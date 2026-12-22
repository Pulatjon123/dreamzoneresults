import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X, FlaskConical } from 'lucide-react';
import { instagramUrl, mapLinks, phoneHref } from '@/config/brand';
import { useBrand } from '@/data/store';
import { useStudents } from '@/data/StudentsContext';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { LogoMark } from './LogoMark';
import { AdminFab } from './AdminFab';
import { BookLessonButton } from './BookLesson';
import { SocialIcons } from './ui/social-icon';
import { LanguageSelector } from './ui/language-selector-dropdown';
import { useI18n } from '@/i18n';

export const NAV = [
  { to: '/results', label: 'Results' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/timeline', label: 'Timeline' },
  { to: '/statistics', label: 'Statistics' },
  { to: '/contact', label: 'Contact' },
] as const;

export function Logo({ className }: { className?: string }) {
  const { t } = useI18n();
  const BRAND = useBrand();
  return (
    <Link to="/" className={cn('flex items-center gap-2.5 max-[359px]:gap-1.5', className)} aria-label={t('{name} — home', { name: BRAND.name })}>
      <LogoMark size={40} className="shrink-0 drop-shadow-[0_6px_14px_rgba(10,116,209,.35)]" />
      <span className="leading-tight">
        <span className="block whitespace-nowrap font-display text-base font-extrabold uppercase tracking-wide max-[359px]:text-[13px] max-[359px]:tracking-normal text-ink-900 dark:text-white">{BRAND.name}</span>
      </span>
    </Link>
  );
}

export function ThemeToggle() {
  const { t } = useI18n();
  const { theme, toggle } = useTheme();
  return (
    <button onClick={toggle} className="btn-ghost h-10 w-10 p-0 phone:h-11 phone:w-11 max-[359px]:!w-10" aria-label={t(theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function Header() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  return (
    <header className={cn('sticky top-0 z-50 transition-all duration-300', scrolled || open ? 'cover-above border-b border-ink-100 bg-white/85 backdrop-blur-xl dark:border-white/5 dark:bg-ink-950/85' : 'border-b border-transparent')}>
      <div className="container flex h-16 items-center justify-between gap-4 max-[359px]:gap-2">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label={t('Main menu')}>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) => cn('relative rounded-lg px-3 py-2 text-sm font-medium transition', isActive ? 'text-ink-900 dark:text-white' : 'text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white')}>
              {({ isActive }) => (
                <>
                  {t(n.label)}
                  {isActive && <motion.span layoutId="nav-pill" className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-brand-600 dark:bg-brand-400" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <LanguageSelector />
          <ThemeToggle />
          {/* The full Russian text is too long for the header on a tablet. */}
          <BookLessonButton className="hidden whitespace-nowrap px-4 py-2.5 sm:inline-flex">{lang === 'ru' ? t('Free lesson') : undefined}</BookLessonButton>
          <button className="btn-ghost h-10 w-10 p-0 phone:h-11 phone:w-11 max-[359px]:!w-10 lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" aria-label={t(open ? 'Close menu' : 'Open menu')}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-nav" aria-label={t('Mobile menu')} className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink-100 bg-white dark:border-white/5 dark:bg-ink-950 lg:hidden"
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <div className="container flex flex-col gap-1 py-4">
              {NAV.map((n, i) => (
                <motion.div key={n.to} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                  <NavLink to={n.to} className={({ isActive }) => cn('block rounded-xl px-4 py-3.5 text-lg font-semibold', isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300' : 'text-ink-700 dark:text-ink-200')}>
                    {t(n.label)}
                  </NavLink>
                </motion.div>
              ))}
              <BookLessonButton className="mt-4 py-4 text-base" />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  const { t } = useI18n();
  const BRAND = useBrand();
  const { students } = useStudents();
  const demoCount = students.filter((s) => s.isDemo).length;
  return (
    <footer className="border-t border-ink-100 bg-ink-50/50 dark:border-white/5 dark:bg-ink-900/40">
      <div className="container grid gap-8 py-10 sm:gap-10 sm:py-14 md:grid-cols-[1.4fr_1fr_auto]">
        <div>
          <Logo />
          {demoCount > 0 && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
              <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {demoCount === students.length ? t('Prototype: all students and results are sample (DEMO) data.') : t('{n} sample (DEMO) records are still shown.', { n: demoCount })}
            </div>
          )}
        </div>
        <div>
          <h3 className="text-sm font-bold">{t('Pages')}</h3>
          <ul className="mt-2 text-sm sm:mt-4 sm:space-y-2.5">
            {NAV.map((n) => <li key={n.to}><Link to={n.to} className="muted inline-block py-2.5 hover:text-ink-900 dark:hover:text-white sm:inline sm:py-0">{t(n.label)}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">{t('Get in touch')}</h3>
          <div className="mt-5">
            <SocialIcons
              call={phoneHref(BRAND.phone)}
              telegram={BRAND.telegram}
              instagram={BRAND.instagram ? instagramUrl(BRAND.instagram) : undefined}
              location={mapLinks(BRAND).open}
            />
          </div>
        </div>
      </div>
      <div className="border-t border-ink-100 dark:border-white/5">
        <div className="container flex flex-col gap-2 py-5 text-xs text-ink-400 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {BRAND.name}. {t('All rights reserved.')}</span>
          <span>{t('Results are published only with the student’s consent.')}</span>
        </div>
      </div>
    </footer>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

export function Layout() {
  const { t } = useI18n();
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">
        {t('Skip to main content')}
      </a>
      <ScrollManager />
      <Header />
      <main id="main" className="flex-1">
        <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <AdminFab />
    </div>
  );
}
