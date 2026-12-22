import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useI18n, type Lang } from '@/i18n';
import { cn } from '@/lib/utils';

/** Drawn as SVG because Windows does not show flag emoji. */
const FLAGS: Record<Lang, JSX.Element> = {
  en: (
    <>
      <path fill="#012169" d="M0 0h60v40H0z" />
      <path stroke="#fff" strokeWidth="8" d="m0 0 60 40M60 0 0 40" />
      <path stroke="#C8102E" strokeWidth="4" d="m0 0 60 40M60 0 0 40" />
      <path stroke="#fff" strokeWidth="13" d="M30 0v40M0 20h60" />
      <path stroke="#C8102E" strokeWidth="8" d="M30 0v40M0 20h60" />
    </>
  ),
  uz: (
    <>
      <path fill="#fff" d="M0 0h60v40H0z" />
      <path fill="#0099B5" d="M0 0h60v12.5H0z" />
      <path fill="#1EB53A" d="M0 27.5h60V40H0z" />
      <path fill="#CE1126" d="M0 12.5h60v1.3H0zM0 26.2h60v1.3H0z" />
      <circle cx="10" cy="6.3" r="4.4" fill="#fff" />
      <circle cx="11.7" cy="6.3" r="4.4" fill="#0099B5" />
      <g fill="#fff">
        <circle cx="19" cy="9.4" r=".9" /><circle cx="22.5" cy="9.4" r=".9" /><circle cx="26" cy="9.4" r=".9" />
        <circle cx="22.5" cy="6.3" r=".9" /><circle cx="26" cy="6.3" r=".9" /><circle cx="26" cy="3.2" r=".9" />
      </g>
    </>
  ),
  ru: (
    <>
      <path fill="#fff" d="M0 0h60v40H0z" />
      <path fill="#0039A6" d="M0 13.3h60v13.4H0z" />
      <path fill="#D52B1E" d="M0 26.7h60V40H0z" />
    </>
  ),
};

const LANGUAGES: Array<{ code: Lang; label: string; short: string }> = [
  { code: 'uz', label: 'O‘zbekcha', short: 'UZ' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'en', label: 'English', short: 'EN' },
];

const Flag = ({ code }: { code: Lang }) => (
  <svg viewBox="0 0 60 40" className="h-3.5 w-[21px] shrink-0 rounded-[3px] ring-1 ring-black/10 dark:ring-white/15" aria-hidden>{FLAGS[code]}</svg>
);

/** Language menu for the header (adapted from the 21st.dev "Language Selector Dropdown" component). */
export function LanguageSelector() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const current = LANGUAGES.find((l) => l.code === lang)!;
  return (
    <div className="relative" ref={ref}>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`${t('Language')}: ${current.label}`}
        className="flex h-9 items-center phone:h-10 gap-1.5 rounded-full border border-ink-200 bg-white/60 px-2.5 text-xs font-bold text-ink-700 shadow-sm backdrop-blur-md transition hover:bg-ink-50 dark:border-white/10 dark:bg-white/5 dark:text-ink-200 dark:hover:bg-white/10"
      >
        <Flag code={lang} />
        {current.short}
        <ChevronDown className={cn('hidden h-3.5 w-3.5 text-ink-400 transition-transform sm:block', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <ul className="absolute right-0 z-10 mt-2 w-44 animate-fade-in overflow-hidden rounded-xl border border-ink-100 bg-white p-1 shadow-lift dark:border-white/10 dark:bg-ink-850">
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                lang={l.code}
                aria-current={l.code === lang || undefined}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                  trigger.current?.focus();
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
                  l.code === lang ? 'font-semibold text-brand-600 dark:text-brand-400' : 'text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/5',
                )}
              >
                <Flag code={l.code} />
                <span className="flex-1">{l.label}</span>
                {l.code === lang && <Check className="h-4 w-4" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
