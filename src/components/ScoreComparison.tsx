import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import type { Student } from '@/types';
import { Rich, useI18n } from '@/i18n';
import { EXAMS, formatScore, formatScoreFull, scoreUnit } from '@/lib/exams';

export function ScoreComparison({ s }: { s: Student }) {
  const { t, tx } = useI18n();
  const exam = EXAMS[s.examType];
  const pct = (v: number) => ((v - exam.min) / (exam.max - exam.min)) * 100;
  const start = s.startingScore;
  const gain = start === null ? null : s.finalScore - start;
  const gainLabel = gain === null ? null : s.examType === 'General English' ? t(gain === 1 ? '+{n} level' : '+{n} levels', { n: gain }) : `+${exam.format(gain)}`;
  const bars = [
    ...(start === null ? [] : [{ label: t('Starting'), value: start, cls: 'bg-ink-300 dark:bg-white/25' }]),
    { label: t('Final'), value: s.finalScore, cls: 'bg-gradient-to-r from-brand-600 to-brand-400' },
  ];
  return (
    <div className="card p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">{t('Score comparison')}</h2>
          <p className="muted text-sm">{tx(exam.label)} · {tx(scoreUnit(s.examType))}</p>
        </div>
        {gainLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
            <TrendingUp className="h-4 w-4" /> {gainLabel}
          </span>
        )}
      </div>

      <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center sm:gap-4">
        <div>
          <div className="muted text-xs font-semibold uppercase tracking-wide sm:tracking-wider">{t('Starting')}</div>
          {start === null ? (
            <div className="muted mt-3 text-sm font-medium">{t('Not published')}</div>
          ) : (
            <div className="font-display text-5xl font-extrabold text-ink-400 sm:text-6xl">{formatScore(s.examType, start)}</div>
          )}
        </div>
        <motion.div initial={{ scale: 0.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} className="grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-white shadow-lift">
          →
        </motion.div>
        <div>
          <div className="muted text-xs font-semibold uppercase tracking-wide sm:tracking-wider">{t('Final')}</div>
          <div className="font-display text-5xl font-extrabold text-brand-600 dark:text-brand-400 sm:text-6xl">{formatScore(s.examType, s.finalScore)}</div>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {bars.map((b, i) => (
          <div key={b.label}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-medium">{b.label}</span>
              <span className="font-semibold tabular-nums">{s.examType === 'CEFR' ? formatScoreFull(s.examType, b.value) : `${formatScore(s.examType, b.value)} / ${formatScore(s.examType, exam.max)}`}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10" role="progressbar" aria-valuemin={exam.min} aria-valuemax={exam.max} aria-valuenow={b.value} aria-label={b.label}>
              <motion.div
                className={`h-full rounded-full ${b.cls}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${pct(b.value)}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.2 + i * 0.25, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="muted mt-6 text-sm">
        {start === null ? (
          t('The starting score and study time were not published, so only the final result is shown.')
        ) : (
          <Rich
            className="font-bold text-ink-800 dark:text-white"
            text={
              s.studyDurationMonths !== null
                ? t('Progress over {n} months: *{p}%* of the scale.', { n: s.studyDurationMonths, p: Math.round(pct(s.finalScore) - pct(start)) })
                : t('Progress: *{p}%* of the scale.', { p: Math.round(pct(s.finalScore) - pct(start)) })
            }
          />
        )}
      </p>
    </div>
  );
}
