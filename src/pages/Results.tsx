import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Search, X } from 'lucide-react';
import { useStudents } from '@/data/StudentsContext';
import { Rich, useI18n } from '@/i18n';
import { useSeo } from '@/hooks/useSeo';
import { EXAM_TYPES, EXAMS, formatScore } from '@/lib/exams';
import { compareByScore, yearsRange } from '@/lib/stats';
import { cn, teachersOf } from '@/lib/utils';
import { CardSkeleton, DemoNotice, EmptyState, ErrorState } from '@/components/ui';
import { ResultCard } from '@/components/StudentCard';
import type { ExamType, Student } from '@/types';

const PAGE = 12;
/** CEFR is filtered by level (B2, C1), other exams by the exact score. */
const scoreKey = (s: Student) => `${s.examType}:${s.examType === 'CEFR' ? formatScore(s.examType, s.finalScore) : s.finalScore}`;
/** IELTS first, then CEFR and the rest; best scores first within each exam. */
const byExamThenScore = (a: Student, b: Student) => EXAM_TYPES.indexOf(a.examType) - EXAM_TYPES.indexOf(b.examType) || compareByScore(a, b);

function FilterSelect({ id, label, value, onChange, className, children }: { id: string; label: string; value: string; onChange: (v: string) => void; className?: string; children: ReactNode }) {
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
        className={cn('input cursor-pointer appearance-none truncate pr-8 sm:pr-10 max-sm:[&>option]:text-ink-900 dark:max-sm:[&>option]:text-white', !value && 'max-sm:text-transparent dark:max-sm:text-transparent', value && 'border-brand-600 font-semibold text-brand-700 dark:border-brand-400 dark:text-brand-300')}>
        {children}
      </select>
      {/* "All exams" and the like don't fit half a phone screen, so phones show the short name. */}
      {!value && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-4 right-8 flex items-center truncate text-ink-900 dark:text-white sm:hidden">{label}</span>}
      <ChevronDown className="pointer-events-none absolute right-3 sm:right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
    </div>
  );
}

export default function Results() {
  const { t, tx } = useI18n();
  useSeo(t('Results'), t('Verified results of our students: search by name or filter by exam, year, teacher and score.'));
  const { students, status, error, reload } = useStudents();
  const [params, setParams] = useSearchParams();
  const [visible, setVisible] = useState(PAGE);

  const q = params.get('q') ?? '';
  const exam = params.get('exam') ?? '';
  const year = params.get('year') ?? '';
  const teacher = params.get('teacher') ?? '';
  const score = params.get('score') ?? '';

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === null || v === '' ? next.delete(k) : next.set(k, v)));
    setParams(next, { replace: true });
  };

  const exams = useMemo(() => EXAM_TYPES.filter((e) => students.some((s) => s.examType === e)), [students]);
  // The teacher and score lists follow the chosen exam.
  const inExam = useMemo(() => (exam ? students.filter((s) => s.examType === exam) : students), [students, exam]);
  const teachers = useMemo(() => [...new Set(inExam.flatMap((s) => teachersOf(s.teacher)))].sort(), [inExam]);
  const chooseExam = (next: string) => {
    const has = (test: (s: Student) => boolean) => students.some((s) => (!next || s.examType === next) && test(s));
    set({
      exam: next,
      ...(score && !has((s) => scoreKey(s) === score) ? { score: null } : {}),
      ...(teacher && !has((s) => teachersOf(s.teacher).includes(teacher)) ? { teacher: null } : {}),
    });
  };
  const years = yearsRange().reverse();
  const scores = useMemo(() => {
    const best = [...new Map(inExam.map((s) => [scoreKey(s), s])).values()].sort(byExamThenScore);
    const mixed = new Set(best.map((s) => s.examType)).size > 1;
    return best.map((s) => ({ key: scoreKey(s), label: `${mixed ? `${tx(EXAMS[s.examType].short)} ` : ''}${formatScore(s.examType, s.finalScore)}` }));
  }, [inExam, tx]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = students.filter(
      (s: Student) =>
        (!needle || s.fullName.toLowerCase().includes(needle)) &&
        (!exam || s.examType === exam) &&
        (!year || s.achievementYear === Number(year)) &&
        (!teacher || teachersOf(s.teacher).includes(teacher)) &&
        (!score || scoreKey(s) === score),
    );
    return list.sort(byExamThenScore);
  }, [students, q, exam, year, teacher, score]);

  useEffect(() => setVisible(PAGE), [q, exam, year, teacher, score]);

  const filtering = !!(q || exam || year || teacher || score);
  const clearAll = () => setParams(new URLSearchParams(), { replace: true });
  const shown = filtered.slice(0, visible);

  return (
    <section className="container py-12 sm:py-16">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{t('Our students’ results')}</h1>
        <p className="muted mt-3 text-lg">{t('Every card shows the final score, teacher, and — where it was published — the starting score and study time. Not just the top results.')}</p>
      </header>
      {students.some((s) => s.isDemo) && <DemoNotice className="mt-6" />}

      {/* Find yourself: name, exam, year, teacher, score */}
      <div className="card mt-8 grid grid-cols-2 gap-3 p-4 lg:grid-cols-[1.5fr_1.1fr_1fr_1.3fr_1fr]" role="search">
        <div className="relative col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <label htmlFor="search" className="sr-only">{t('Search by name')}</label>
          <input id="search" type="search" className="input pl-11" placeholder={t('Type a student’s name…')} value={q} onChange={(e) => set({ q: e.target.value || null })} />
        </div>
        <FilterSelect id="exam" label={t('Exam')} value={exam} onChange={chooseExam}>
          <option value="">{t('All exams')}</option>
          {exams.map((e: ExamType) => <option key={e} value={e}>{tx(EXAMS[e].label)}</option>)}
        </FilterSelect>
        <FilterSelect id="year" label={t('Year')} value={year} onChange={(v) => set({ year: v })}>
          <option value="">{t('All years')}</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </FilterSelect>
        <FilterSelect id="teacher" label={t('Teacher')} value={teacher} onChange={(v) => set({ teacher: v })}>
          <option value="">{t('All teachers')}</option>
          {teachers.map((name) => <option key={name} value={name}>{name}</option>)}
        </FilterSelect>
        <FilterSelect id="score" label={t('Score')} value={score} onChange={(v) => set({ score: v })}>
          <option value="">{t('All scores')}</option>
          {scores.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </FilterSelect>
      </div>

      <div className="mt-6">
        <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
          <p className="muted text-sm" aria-live="polite">
            {status === 'ready' && <Rich className="font-bold text-ink-900 dark:text-white" text={t(filtered.length === 1 ? '*{n}* result found' : '*{n}* results found', { n: filtered.length })} />}
          </p>
          {filtering && <button className="inline-flex items-center gap-1 text-sm phone:-my-2 phone:py-2 phone:pl-3 font-semibold text-brand-600 hover:underline dark:text-brand-400" onClick={clearAll}><X className="h-4 w-4" />{t('Clear')}</button>}
        </div>
        {status === 'error' && <ErrorState message={error} onRetry={reload} />}
        {status === 'loading' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
        )}
        {status === 'ready' && filtered.length === 0 && (
          <EmptyState title={t('Nothing found')} text={t('Try a different search or change the filters.')} action={<button className="btn-secondary" onClick={clearAll}>{t('Clear everything')}</button>} />
        )}
        {status === 'ready' && filtered.length > 0 && (
          <>
            <motion.ul layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {shown.map((s) => (
                  <motion.li key={s.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                    <ResultCard s={s} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
            <div className="mt-10 flex flex-col items-center gap-2">
              {visible < filtered.length ? (
                <button className="btn-secondary w-full px-8 sm:w-auto" onClick={() => setVisible((v) => v + PAGE)}>{t('Show more ({n})', { n: filtered.length - visible })}</button>
              ) : (
                filtered.length > PAGE && <p className="muted text-sm">{t('All results shown')}</p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
