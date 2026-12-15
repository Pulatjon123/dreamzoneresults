import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Languages, Quote } from 'lucide-react';
import { Avatar, DemoBadge } from '@/components/ui';
import { EXAMS, formatScore } from '@/lib/exams';
import { cn, formatDate } from '@/lib/utils';
import { LANGUAGE_NAMES, type ThanksWithStudent } from '@/data/thanks';

const langName = (code: string | null) => (code ? LANGUAGE_NAMES[code] ?? code : 'the original language');

/** One thank-you message. `compact` clamps long text (used in the moving marquee). */
export function ThanksCard({ t, compact = false, className }: { t: ThanksWithStudent; compact?: boolean; className?: string }) {
  const [showOriginal, setShowOriginal] = useState(false);
  const s = t.student;
  const translated = !!t.textOriginal;
  return (
    <figure className={cn('card relative flex flex-col p-6', compact ? 'h-full w-[300px] shrink-0 sm:w-[360px]' : '', className)}>
      <Quote className="h-7 w-7 text-brand-200 dark:text-brand-500/40" aria-hidden />
      <blockquote className={cn('mt-3 flex-1 text-[15px] leading-relaxed text-ink-700 dark:text-ink-200', compact && 'line-clamp-6')}>
        “{t.textEn}”
      </blockquote>

      {!compact && translated && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowOriginal((v) => !v)}
            aria-expanded={showOriginal}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300"
          >
            <Languages className="h-3.5 w-3.5" aria-hidden />
            {showOriginal ? 'Hide original' : `Show original (${langName(t.originalLanguage)})`}
          </button>
          <AnimatePresence initial={false}>
            {showOriginal && (
              <motion.p
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
                lang={t.originalLanguage ?? undefined}
              >
                <span className="mt-2 block rounded-xl bg-ink-50 p-3 text-sm italic leading-relaxed text-ink-600 dark:bg-white/5 dark:text-ink-300">{t.textOriginal}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      <figcaption className="mt-5 flex items-center gap-3 border-t border-ink-100 pt-4 dark:border-white/5">
        <Avatar name={s.fullName} photo={s.photo} size={40} rounded="rounded-xl" />
        <div className="min-w-0 flex-1">
          <Link to={`/students/${s.slug}`} className="block truncate font-semibold hover:text-brand-600 dark:hover:text-brand-300">
            {t.authorRole === 'parent' ? `Parent of ${s.fullName}` : s.fullName}
          </Link>
          <div className="muted truncate text-xs">
            {EXAMS[s.examType].label} {formatScore(s.examType, s.finalScore)} · {formatDate(t.messageDate)}
          </div>
        </div>
        {t.isDemo && <DemoBadge />}
      </figcaption>
      {translated && <div className="mt-2 text-[11px] text-ink-400">Translated from {langName(t.originalLanguage)}</div>}
    </figure>
  );
}

/**
 * Two rows of thank-you cards drifting in opposite directions. Hover or focus pauses a row;
 * people who prefer reduced motion get a still row they can scroll sideways.
 */
export function ThanksMarquee({ thanks }: { thanks: ThanksWithStudent[] }) {
  if (!thanks.length) return null;
  // Medium-length messages read best while moving (one-liners say little, long ones stay on the Thanks page).
  const medium = thanks.filter((t) => t.textEn.length >= 60 && t.textEn.length <= 260);
  const pool = (medium.length >= 8 ? medium : thanks).slice(0, 24);
  const rows = [pool.filter((_, i) => i % 2 === 0), pool.filter((_, i) => i % 2 === 1)].filter((r) => r.length);
  return (
    <div className="relative space-y-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      {rows.map((row, r) => (
        <div key={r} className="group flex items-start overflow-hidden motion-reduce:overflow-x-auto">
          <div
            className={cn(
              'flex w-max items-stretch gap-4 pr-4 animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none',
              r === 1 && '[animation-direction:reverse]',
            )}
            style={{ animationDuration: `${Math.max(40, row.length * 9)}s` }}
          >
            {[...row, ...row].map((t, i) => (
              <div key={`${t.id}-${i}`} aria-hidden={i >= row.length || undefined} className={cn(i >= row.length && 'motion-reduce:hidden')}>
                <ThanksCard t={t} compact />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ThanksCount({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-600 dark:bg-rose-400/10 dark:text-rose-300">
      <Heart className="h-4 w-4 fill-current" aria-hidden /> {n} thank-you {n === 1 ? 'message' : 'messages'}
    </span>
  );
}
