import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, GraduationCap, Timer } from 'lucide-react';
import type { Student } from '@/types';
import { EXAMS, formatScore } from '@/lib/exams';
import { useI18n } from '@/i18n';
import { Avatar, DemoBadge, VerifiedBadge } from './ui';

export function ScoreBadge({ student, size = 'md' }: { student: Student; size?: 'md' | 'lg' }) {
  const { tx } = useI18n();
  return (
    <div className="shrink-0 text-right">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{tx(EXAMS[student.examType].short)}</div>
      <div className={size === 'lg' ? 'font-display text-4xl font-extrabold text-brand-600 dark:text-brand-400' : 'font-display text-3xl font-extrabold text-brand-600 dark:text-brand-400'}>
        {formatScore(student.examType, student.finalScore)}
      </div>
    </div>
  );
}

/** Used on the home page "Featured" grid. */
export function FeaturedCard({ s }: { s: Student }) {
  const { t } = useI18n();
  return (
    <article className="card group relative flex h-full flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={s.fullName} photo={s.photo} size={56} />
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold">{s.fullName}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <VerifiedBadge verified={s.isVerified} />
              {s.isDemo && <DemoBadge />}
            </div>
          </div>
        </div>
        <ScoreBadge student={s} />
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-ink-50/70 p-3 text-sm dark:bg-white/[0.03]">
        <div>
          <dt className="muted text-xs">{t('Year')}</dt>
          <dd className="font-semibold">{s.achievementYear}</dd>
        </div>
        <div>
          <dt className="muted text-xs">{t('Teacher')}</dt>
          <dd className="truncate font-semibold">{s.teacher || '—'}</dd>
        </div>
      </dl>
      <Link to={`/students/${s.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:gap-2 transition-all dark:text-brand-400">
        {t('View details')} <ArrowRight className="h-4 w-4" />
        <span className="absolute inset-0" aria-hidden />
        <span className="sr-only">— {s.fullName}</span>
      </Link>
    </article>
  );
}

/** Used on the Results grid. */
export function ResultCard({ s }: { s: Student }) {
  const { t, tx } = useI18n();
  const exam = EXAMS[s.examType];
  const pct = (v: number) => ((v - exam.min) / (exam.max - exam.min)) * 100;
  return (
    <article className="card group relative flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-start gap-3">
        <Avatar name={s.fullName} photo={s.photo} size={52} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold">
            <Link to={`/students/${s.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {s.fullName}
            </Link>
          </h3>
          <p className="muted text-sm">{s.examType === 'CEFR' ? `${exam.short} · ${s.finalScore}/${exam.max}` : tx(exam.label)}</p>
        </div>
        <ArrowUpRight className="h-5 w-5 text-ink-300 transition group-hover:text-brand-600 dark:group-hover:text-brand-400" aria-hidden />
      </div>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('Starting')}</div>
          {s.startingScore === null ? (
            <div className="pt-1.5 text-xs font-medium text-ink-400">{t('not published')}</div>
          ) : (
            <div className="font-display text-xl font-bold text-ink-500 dark:text-ink-300">{formatScore(s.examType, s.startingScore)}</div>
          )}
        </div>
        <ArrowRight className="mb-1.5 h-4 w-4 text-ink-300" aria-hidden />
        <div className="text-right">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('Final')}</div>
          <div className="font-display text-3xl font-extrabold text-brand-600 dark:text-brand-400">{formatScore(s.examType, s.finalScore)}</div>
        </div>
      </div>
      <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10" aria-hidden>
        {s.startingScore === null ? (
          <div className="absolute inset-y-0 left-0 rounded-full bg-brand-600 dark:bg-brand-400" style={{ width: `${pct(s.finalScore)}%` }} />
        ) : (
          <>
            <div className="absolute inset-y-0 left-0 rounded-full bg-ink-300 dark:bg-white/25" style={{ width: `${pct(s.startingScore)}%` }} />
            <div className="absolute inset-y-0 rounded-full bg-brand-600 dark:bg-brand-400" style={{ left: `${pct(s.startingScore)}%`, width: `${pct(s.finalScore) - pct(s.startingScore)}%` }} />
          </>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink-100 pt-4 text-xs text-ink-500 dark:border-white/5 dark:text-ink-400">
        <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{s.achievementYear}</span>
        {s.studyDurationMonths !== null && <span className="inline-flex items-center gap-1"><Timer className="h-3.5 w-3.5" />{t('{n} mo', { n: s.studyDurationMonths })}</span>}
        {s.teacher && <span className="inline-flex min-w-0 items-center gap-1"><GraduationCap className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{s.teacher}</span></span>}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <VerifiedBadge verified={s.isVerified} />
        {s.isDemo && <DemoBadge />}
      </div>
    </article>
  );
}
