import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark';
const ThemeCtx = createContext<{ theme: Theme; toggle: () => void } | null>(null);

/** A theme picked with the sun/moon button. Kept for this visit only; the next visit follows the clock again. */
const CHOICE_KEY = 'theme-choice';

/** Dark from 18:00 to 06:00 on the visitor's own clock. index.html applies the same hours before first paint. */
const themeForNow = (): Theme => {
  const h = new Date().getHours();
  return h >= 18 || h < 6 ? 'dark' : 'light';
};

const hasChoice = () => {
  try {
    return sessionStorage.getItem(CHOICE_KEY) !== null;
  } catch {
    return false;
  }
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  );
  const [chosen, setChosen] = useState(hasChoice);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Switch by itself if the page stays open into the evening or the morning.
  useEffect(() => {
    if (chosen) return;
    const sync = () => setTheme(themeForNow());
    const timer = window.setInterval(sync, 60_000);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [chosen]);

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setChosen(true);
    try {
      sessionStorage.setItem(CHOICE_KEY, next);
    } catch {
      /* storage unavailable: the choice still holds until the page is reloaded */
    }
  }, [theme]);

  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
