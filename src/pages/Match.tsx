import { useMemo, useState } from 'react';
import { BookLessonButton } from '@/components/BookLesson';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles, Target, Timer, GraduationCap } from 'lucide-react';
import { useStudents } from '@/data/StudentsContext';
import { useSeo } from '@/hooks/useSeo';
import { matchStudents } from '@/lib/matching';
import { cn } from '@/lib/utils';
import { Avatar, CardSkeleton, DemoBadge, DemoNotice, EmptyState, ErrorState, VerifiedBadge } from '@/components/ui';

const CURRENT = [3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5];
const TARGET = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9];
const DURATIONS: Array<{ v: number | null; label: string }> = [
  { v: null, label: 'Any' },
  { v: 3, label: '~3 months' },
  { v: 6, label: '~6 months' },
  { v: 9, label: '~9 months' },
  { v: 12, label: '12+ months' },
];

function ScorePicker({ label, icon: Icon, options, value, onChange, disabled }: { label: string; icon: typeof Target; options: number[]; value: number; onChange: (v: number) => void; disabled?: (v: number) => boolean }) {
  return (
    <fieldset>
      <legend className="label flex items-center gap-2"><Icon className="h-4 w-4 text-brand-600" />{label}</legend>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-9">
        {options.map((o) => {
          const off = disabled?.(o);
          return (
            <button key={o} type="button" disabled={off} onClick={() => onChange(o)} aria-pressed={value === o}
              className={cn('rounded-xl border py-2.5 font-display text-sm font-bold tabular-nums transition',
                value === o ? 'border-brand-600 bg-brand-600 text-white shadow-[0_6px_16px_-6px_rgba(10,116,209,.6)]' : 'border-ink-200 hover:border-brand-400 dark:border-white/10',
                off && 'cursor-not-allowed opacity-30 hover:border-ink-200')}>
              {o.toFixed(1)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function Match() {
  useSeo('Find a student like me', 'Pick your current and target IELTS score and see students who made the same journey.');
  const { students, status, error, reload } = useStudents();
  const [current, setCurrent] = useState(4.5);
  const [target, setTarget] = useState(7);
  const [months, setMonths] = useState<number | null>(null);

  const results = useMemo(() => matchStudents(students, { current, target, months }), [students, current, target, months]);
  const strong = results.filter((r) => r.score >= 40);
  const pct = (v: number) => (v / 9) * 100;

  const pickCurrent = (v: number) => {
    setCurrent(v);
    if (target <= v) setTarget(Math.min(9, v + 1));
  };

  return (
    <section className="container py-12 sm:py-16">
      <header className="mx-auto max-w-2xl text-center">
        <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Interactive match</span>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Find a student like me</h1>
        <p className="muted mt-3 text-lg">Pick your current and target IELTS score — we’ll show students who made the same journey.</p>
      </header>
      {students.some((s) => s.isDemo) && <DemoNotice className="mx-auto mt-8 max-w-4xl" />}

      <div className="card mx-auto mt-8 max-w-4xl space-y-8 p-6 sm:p-8">
        <ScorePicker label="Your current IELTS score" icon={GraduationCap} options={CURRENT} value={current} onChange={pickCurrent} />
        <ScorePicker label="Your target score" icon={Target} options={TARGET} value={target} onChange={setTarget} disabled={(v) => v <= current} />
        <fieldset>
          <legend className="label flex items-center gap-2"><Timer className="h-4 w-4 text-brand-600" />Study time <span className="muted font-normal">(optional)</span></legend>
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((d) => (
              <button key={d.label} type="button" className={cn('chip', months === d.v && 'chip-active')} onClick={() => setMonths(d.v)} aria-pressed={months === d.v}>{d.label}</button>
            ))}
          </div>
        </fieldset>

        {/* Journey visual */}
        <div className="rounded-2xl bg-ink-50/70 p-5 dark:bg-white/[0.03]">
          <div className="mb-3 flex justify-between text-sm">
            <span className="muted">Your journey</span>
            <span className="font-bold text-brand-600 dark:text-brand-400">+{(target - current).toFixed(1)} band</span>
          </div>
          <div className="relative h-3 rounded-full bg-ink-200/70 dark:bg-white/10">
            <motion.div className="absolute inset-y-0 rounded-full bg-gradient-to-r from-brand-600 to-brand-400" animate={{ left: `${pct(current)}%`, width: `${pct(target) - pct(current)}%` }} transition={{ type: 'spring', stiffness: 200, damping: 26 }} />
            <motion.span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-ink-500 shadow dark:border-ink-900" animate={{ left: `${pct(current)}%` }} />
            <motion.span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-brand-600 shadow dark:border-ink-900" animate={{ left: `${pct(target)}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-ink-400"><span>0</span><span>4.5</span><span>9.0</span></div>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-5xl">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold">Students like you</h2>
          {status === 'ready' && <span className="muted text-sm" aria-live="polite">{strong.length} {strong.length === 1 ? 'match' : 'matches'}</span>}
        </div>
        {status === 'error' && <ErrorState message={error} onRetry={reload} />}
        {status === 'loading' && <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>}
        {status === 'ready' && strong.length === 0 && (
          <EmptyState title="No matching journey yet" text="We didn’t find enough similar results for this combination. In a free lesson we’ll build a realistic plan for you." action={<BookLessonButton />} />
        )}
        {status === 'ready' && strong.length > 0 && (
          <motion.ul layout className="grid gap-4 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {strong.map(({ student: s, score }) => (
                <motion.li key={s.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3 }}>
                  <article className="card group relative flex gap-4 p-5 transition hover:shadow-lift">
                    <Avatar name={s.fullName} photo={s.photo} size={64} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate font-bold">
                          <Link to={`/students/${s.slug}`} className="after:absolute after:inset-0">{s.fullName}</Link>
                        </h3>
                        <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-bold', score >= 75 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300' : 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300')}>
                          {score}% match
                        </span>
                      </div>
                      <div className="mt-2 flex items-baseline gap-2 font-display">
                        {s.startingScore !== null && (
                          <>
                            <span className="text-lg font-bold text-ink-400">{s.startingScore.toFixed(1)}</span>
                            <ArrowRight className="h-4 w-4 self-center text-ink-300" />
                          </>
                        )}
                        <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">{s.finalScore.toFixed(1)}</span>
                        <span className="muted ml-auto font-sans text-xs">{s.studyDurationMonths !== null ? `in ${s.studyDurationMonths} months` : s.startingScore === null ? 'starting score not published' : ''}</span>
                      </div>
                      <div className="muted mt-2 truncate text-xs">Teacher: {s.teacher}</div>
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <VerifiedBadge verified={s.isVerified} />
                        {s.isDemo && <DemoBadge />}
                        <span className="ml-auto text-xs font-semibold text-brand-600 group-hover:underline dark:text-brand-400">Profile →</span>
                      </div>
                    </div>
                  </article>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
        <p className="muted mt-6 text-center text-xs">The match is based on how close the starting score, final score, improvement and (if chosen) study time are. It is not a guarantee.</p>
      </div>
    </section>
  );
}
