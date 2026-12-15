import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStudents } from '@/data/StudentsContext';
import { useSeo } from '@/hooks/useSeo';
import { EXAMS, EXAM_TYPES, formatScore } from '@/lib/exams';
import { compareByScore, yearsRange } from '@/lib/stats';
import { cn, teachersOf } from '@/lib/utils';
import { CardSkeleton, DemoNotice, EmptyState, ErrorState } from '@/components/ui';
import { ResultCard } from '@/components/StudentCard';
import type { ExamType, Student } from '@/types';

const PAGE = 9;
type Sort = 'score' | 'newest' | 'oldest';
const SORTS: Record<Sort, string> = { score: 'Highest score', newest: 'Newest', oldest: 'Oldest' };

export default function Results() {
  useSeo('Wall of Fame', 'Verified results of our students: search and filter by year, exam type and teacher.');
  const { students, status, error, reload } = useStudents();
  const [params, setParams] = useSearchParams();
  const [visible, setVisible] = useState(PAGE);
  const [panelOpen, setPanelOpen] = useState(false);

  const q = params.get('q') ?? '';
  const year = params.get('year') ?? '';
  const exam = (params.get('exam') ?? '') as ExamType | '';
  const teacher = params.get('teacher') ?? '';
  const sort = (params.get('sort') as Sort) || 'score';
  const scale = exam ? EXAMS[exam] : null;
  const min = params.get('min') !== null && scale ? Number(params.get('min')) : scale?.min ?? 0;
  const max = params.get('max') !== null && scale ? Number(params.get('max')) : scale?.max ?? 0;

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === null || v === '' ? next.delete(k) : next.set(k, v)));
    setParams(next, { replace: true });
  };

  const teachers = useMemo(() => [...new Set(students.flatMap((s) => teachersOf(s.teacher)))].sort(), [students]);
  const years = yearsRange();

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = students.filter(
      (s: Student) =>
        (!needle || s.fullName.toLowerCase().includes(needle)) &&
        (!year || s.achievementYear === Number(year)) &&
        (!exam || s.examType === exam) &&
        (!teacher || teachersOf(s.teacher).includes(teacher)) &&
        (!scale || (s.finalScore >= min && s.finalScore <= max)),
    );
    if (sort === 'score') list.sort(compareByScore);
    if (sort === 'newest') list.sort((a, b) => b.achievementDate.localeCompare(a.achievementDate));
    if (sort === 'oldest') list.sort((a, b) => a.achievementDate.localeCompare(b.achievementDate));
    return list;
  }, [students, q, year, exam, teacher, scale, min, max, sort]);

  useEffect(() => setVisible(PAGE), [q, year, exam, teacher, min, max, sort]);

  const activeCount = [year, exam, teacher, params.get('min') ?? params.get('max')].filter(Boolean).length;
  const clearAll = () => setParams(new URLSearchParams(q ? { q } : {}), { replace: true });
  const shown = filtered.slice(0, visible);

  const filtersUi = (
    <div className="space-y-6">
      <fieldset>
        <legend className="label">Year</legend>
        <div className="flex flex-wrap gap-2">
          <button className={cn('chip', !year && 'chip-active')} onClick={() => set({ year: null })} aria-pressed={!year}>All</button>
          {years.map((y) => (
            <button key={y} className={cn('chip', year === String(y) && 'chip-active')} onClick={() => set({ year: year === String(y) ? null : String(y) })} aria-pressed={year === String(y)}>{y}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Exam type</legend>
        <div className="flex flex-wrap gap-2">
          <button className={cn('chip', !exam && 'chip-active')} onClick={() => set({ exam: null, min: null, max: null })} aria-pressed={!exam}>All</button>
          {EXAM_TYPES.map((e) => (
            <button key={e} className={cn('chip', exam === e && 'chip-active')} onClick={() => set({ exam: exam === e ? null : e, min: null, max: null })} aria-pressed={exam === e}>{EXAMS[e].label}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Score range (final)</legend>
        {scale && exam ? (
          <div className="rounded-xl border border-ink-100 p-4 dark:border-white/10">
            <div className="mb-3 flex justify-between text-sm font-semibold tabular-nums">
              <span>{formatScore(exam, min)}</span>
              <span>{formatScore(exam, max)}</span>
            </div>
            <label className="sr-only" htmlFor="min-range">Minimum score</label>
            <input id="min-range" type="range" min={scale.min} max={scale.max} step={scale.step} value={min}
              onChange={(e) => set({ min: String(Math.min(Number(e.target.value), max)) })} />
            <label className="sr-only" htmlFor="max-range">Maximum score</label>
            <input id="max-range" type="range" className="mt-3" min={scale.min} max={scale.max} step={scale.step} value={max}
              onChange={(e) => set({ max: String(Math.max(Number(e.target.value), min)) })} />
          </div>
        ) : (
          <p className="muted rounded-xl border border-dashed border-ink-200 p-3 text-sm dark:border-white/10">Choose an exam type first to set a score range — each exam has its own scale.</p>
        )}
      </fieldset>
      <div>
        <label htmlFor="teacher" className="label">Teacher</label>
        <select id="teacher" className="input" value={teacher} onChange={(e) => set({ teacher: e.target.value || null })}>
          <option value="">All teachers</option>
          {teachers.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      {activeCount > 0 && (
        <button className="btn-ghost w-full" onClick={clearAll}><X className="h-4 w-4" />Clear filters</button>
      )}
    </div>
  );

  return (
    <section className="container py-12 sm:py-16">
      <header className="max-w-3xl">
        <span className="eyebrow">Wall of Fame</span>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Our students’ results</h1>
        <p className="muted mt-3 text-lg">Every card shows the final score, teacher, and — where it was published — the starting score and study time. Not just the top results.</p>
      </header>
      {students.some((s) => s.isDemo) && <DemoNotice className="mt-6" />}

      {/* Toolbar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <label htmlFor="search" className="sr-only">Search by name</label>
          <input id="search" type="search" className="input pl-11" placeholder="Type a student’s name…" value={q} onChange={(e) => set({ q: e.target.value || null })} />
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1 sm:w-52 sm:flex-none">
            <label htmlFor="sort" className="sr-only">Sort</label>
            <select id="sort" className="input appearance-none pr-10" value={sort} onChange={(e) => set({ sort: e.target.value === 'score' ? null : e.target.value })}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          </div>
          <button className="btn-secondary lg:hidden" onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen} aria-controls="filters-mobile">
            <SlidersHorizontal className="h-4 w-4" /> Filters{activeCount > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[11px] text-white">{activeCount}</span>}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {panelOpen && (
          <motion.div id="filters-mobile" className="overflow-hidden lg:hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <div className="card mt-3 p-5">{filtersUi}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="card sticky top-24 p-5">{filtersUi}</div>
        </aside>

        <div>
          <p className="muted mb-4 text-sm" aria-live="polite">
            {status === 'ready' && <><strong className="text-ink-900 dark:text-white">{filtered.length}</strong> {filtered.length === 1 ? 'result' : 'results'} found</>}
          </p>
          {status === 'error' && <ErrorState message={error} onRetry={reload} />}
          {status === 'loading' && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
          )}
          {status === 'ready' && filtered.length === 0 && (
            <EmptyState title="Nothing found" text="Try a different search or change the filters." action={<button className="btn-secondary" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Clear everything</button>} />
          )}
          {status === 'ready' && filtered.length > 0 && (
            <>
              <motion.ul layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
                  <button className="btn-secondary px-8" onClick={() => setVisible((v) => v + PAGE)}>Show more ({filtered.length - visible})</button>
                ) : (
                  filtered.length > PAGE && <p className="muted text-sm">All results shown</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
