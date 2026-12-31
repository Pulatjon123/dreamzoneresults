import { Link } from 'react-router-dom';
import { BookOpen, Headphones, Mic, PenLine } from 'lucide-react';
import type { Student } from '@/types';
import { useI18n } from '@/i18n';
import { EXAMS, formatScoreFull } from '@/lib/exams';
import { hasSkillScores, SKILLS, skillScores } from '@/lib/skills';

const ICONS = { Listening: Headphones, Reading: BookOpen, Writing: PenLine, Speaking: Mic };

/** Listening, Reading, Writing and Speaking for each exam the student has taken (IELTS and CEFR). */
export function SkillScores({ results, currentId }: { results: Student[]; currentId: string }) {
  const { t, tx } = useI18n();
  const shown = results.filter((s) => s.id !== currentId || hasSkillScores(s));
  if (shown.length === 0) return null;
  return (
    <div className="card p-5 sm:p-8">
      <h2 className="text-xl font-bold">{t('Scores by skill')}</h2>
      <div className="mt-6 space-y-8">
        {shown.map((s) => {
          const scores = skillScores(s);
          return (
            <div key={s.id}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-semibold">
                  {s.id === currentId ? tx(EXAMS[s.examType].label) : (
                    <Link to={`/students/${s.slug}`} className="text-brand-600 hover:underline dark:text-brand-400">{tx(EXAMS[s.examType].label)}</Link>
                  )}
                </h3>
                <span className="text-sm">
                  <span className="muted">{t('Overall score')}:</span>{' '}
                  <span className="font-bold text-brand-600 dark:text-brand-400">{formatScoreFull(s.examType, s.finalScore)}</span>
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {SKILLS.map((skill) => {
                  const Icon = ICONS[skill];
                  const v = scores[skill];
                  return (
                    <div key={skill} className="rounded-2xl border border-ink-100 p-4 dark:border-white/10">
                      <dt className="muted flex items-center gap-1.5 text-xs font-medium"><Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />{skill}</dt>
                      {v === null
                        ? <dd className="muted mt-2 text-sm">{t('Not published')}</dd>
                        : <dd className="mt-1 font-display text-3xl font-extrabold tabular-nums">{s.examType === 'IELTS' ? v.toFixed(1) : v}</dd>}
                    </div>
                  );
                })}
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}
