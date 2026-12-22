import { Component, type ReactNode } from 'react';
import { RotateCw } from 'lucide-react';
import { useI18n } from '@/i18n';

const KEY = 'dz-page-reloads';
const WINDOW_MS = 60_000;
/** Wait before each automatic reload. When these run out, the visitor gets a button instead. */
const DELAYS_MS = [0, 2_000, 5_000];

/** A page file was missing, which happens when a new version is published while the site is open. */
const isMissingFile = (e: unknown) =>
  e instanceof Error && /dynamically imported module|importing a module script failed|unable to preload css/i.test(e.message);

/** Returns the wait before the next reload, or null when we should stop reloading. */
function nextReload(): number | null {
  if (!navigator.onLine) return null;
  try {
    const now = Date.now();
    const recent = (JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as number[]).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= DELAYS_MS.length) return null;
    sessionStorage.setItem(KEY, JSON.stringify([...recent, now]));
    return DELAYS_MS[recent.length];
  } catch {
    return null; // without storage we can't count reloads, so don't risk an endless loop
  }
}

function FailedPage() {
  const { t } = useI18n();
  return (
    <div role="alert" className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <h1 className="text-2xl font-extrabold">{t('This page didn’t load')}</h1>
        <p className="muted mt-2">{t('Check your internet connection, then refresh the page.')}</p>
        <button className="btn-primary mt-6" onClick={() => window.location.reload()}>
          <RotateCw className="h-4 w-4" /> {t('Refresh')}
        </button>
      </div>
    </div>
  );
}

type State = { status: 'ok' | 'reloading' | 'failed' };

/** Reloads the page when one of its files is missing, and shows a message instead of a blank screen for any other crash. */
export class PageErrorBoundary extends Component<{ children: ReactNode; loader: ReactNode }, State> {
  state: State = { status: 'ok' };

  static getDerivedStateFromError(error: unknown): State {
    return { status: isMissingFile(error) ? 'reloading' : 'failed' };
  }

  componentDidCatch(error: unknown) {
    if (!isMissingFile(error)) return;
    const wait = nextReload();
    if (wait === null) this.setState({ status: 'failed' });
    else window.setTimeout(() => window.location.reload(), wait);
  }

  render() {
    if (this.state.status === 'ok') return this.props.children;
    if (this.state.status === 'reloading') return this.props.loader;
    return <FailedPage />;
  }
}
