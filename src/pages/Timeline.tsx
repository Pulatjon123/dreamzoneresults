import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Camera, CheckCircle2, Trophy, Users } from 'lucide-react';
import { useStudents } from '@/data/StudentsContext';
import { useSeo } from '@/hooks/useSeo';
import { useI18n } from '@/i18n';
import { useSiteData } from '@/data/store';
import { compareByScore } from '@/lib/stats';
import { EXAM_TYPES, EXAMS, formatScore } from '@/lib/exams';
import { cn } from '@/lib/utils';
import { Avatar, DemoBadge, DemoNotice } from '@/components/ui';

export default function Timeline() {
  const { t: tr, tx } = useI18n();
  useSeo(tr('Our journey'), tr('Key milestones and each year’s results.'));
  const { students, status } = useStudents();
  const { timeline } = useSiteData().data;
  /** Newest year first */
  const TIMELINE = useMemo(() => [...timeline].sort((a, b) => b.year - a.year), [timeline]);
  const [seen, setActive] = useState(0);
  const active = seen || TIMELINE[0]?.year;
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const byYear = useMemo(
    () =>
      Object.fromEntries(
        TIMELINE.map((t) => {
          const list = students.filter((s) => s.achievementYear === t.year);
          const main = list.filter((s) => s.examType !== 'CEFR');
          const exams = EXAM_TYPES.map((exam) => ({ exam, count: list.filter((s) => s.examType === exam).length })).filter((x) => x.count > 0);
          // every exam is counted; the top list stays without CEFR
          return [t.year, { count: list.length, exams, top: [...main].sort(compareByScore).slice(0, 3) }];
        }),
      ),
    [students, TIMELINE],
  );

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.getAttribute('data-year')))),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-year]').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [TIMELINE]);

  const jump = (y: number) => document.getElementById(`year-${y}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <section className="container overflow-x-clip py-12 sm:py-16">
      <header className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{tr('Our journey')}</h1>
      </header>
      {TIMELINE.some((t) => t.isDemo) && (
        <DemoNotice className="mx-auto mt-8 max-w-3xl">{tr('The centre’s milestones are samples. They will be replaced with the real history.')}</DemoNotice>
      )}

      {/* Year nav */}
      <nav aria-label={tr('Years')} className="sticky top-16 z-30 -mx-4 mt-8 border-b border-ink-100 bg-white/85 px-4 py-3 backdrop-blur-xl dark:border-white/5 dark:bg-ink-950/85 sm:mx-0 sm:rounded-2xl sm:border">
        <ul className="flex justify-center gap-2">
          {TIMELINE.map((t) => (
            <li key={t.year}>
              <button onClick={() => jump(t.year)} aria-current={active === t.year ? 'step' : undefined}
                className={cn('relative rounded-full px-4 py-2.5 font-display sm:py-1.5 text-sm font-bold transition', active === t.year ? 'text-white' : 'text-ink-500 hover:text-ink-900 dark:hover:text-white')}>
                {active === t.year && <motion.span layoutId="year-pill" className="absolute inset-0 rounded-full bg-brand-600" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{t.year}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <ol ref={listRef} className="relative mx-auto mt-12 max-w-4xl">
        <div className="absolute bottom-0 left-[19px] top-0 w-0.5 bg-ink-100 dark:bg-white/10 md:left-1/2 md:-translate-x-1/2" aria-hidden />
        <motion.div style={{ scaleY: progress }} className="absolute bottom-0 left-[19px] top-0 w-0.5 origin-top bg-brand-600 md:left-1/2 md:-translate-x-1/2" aria-hidden />

        {TIMELINE.map((t, i) => {
          const data = byYear[t.year];
          const right = i % 2 === 1;
          return (
            <li key={t.year} id={`year-${t.year}`} data-year={t.year} className="relative scroll-mt-36 pb-16 pl-14 last:pb-0 md:grid md:grid-cols-2 md:gap-12 md:pl-0">
              <div className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full border-4 border-white bg-brand-600 font-display text-[11px] font-extrabold text-white shadow-lift dark:border-ink-950 md:left-1/2 md:-translate-x-1/2">
                {String(t.year).slice(2)}
              </div>
              <motion.div initial={{ opacity: 0, x: right ? 24 : -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={cn(right ? 'md:col-start-2' : 'md:col-start-1 md:text-right')}>
                <div className="font-display text-5xl font-extrabold text-brand-600 dark:text-brand-400">{t.year}</div>
                <h2 className="mt-1 text-2xl font-bold">{tx(t.title)}</h2>
                <ul className={cn('mt-4 space-y-2 text-[15px]', !right && 'md:ml-auto')}>
                  {t.milestones.map((m) => (
                    <li key={m} className={cn('flex items-start gap-2', !right && 'md:flex-row-reverse')}>
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span className="text-ink-700 dark:text-ink-200">{tx(m)}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.1 }}
                className={cn('mt-6 md:mt-0', right ? 'md:col-start-1 md:row-start-1' : 'md:col-start-2')}>
                <div className="card p-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4 text-brand-600" />{tr('Number of results')}</span>
                    <span className="font-display text-2xl font-extrabold">{status === 'ready' ? data.count : '—'}</span>
                  </div>
                  {status === 'ready' && data.count > 0 && (
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="muted flex flex-wrap gap-x-3 text-sm">{data.exams.map((x) => <span key={x.exam} className="whitespace-nowrap">{tx(EXAMS[x.exam].short)}: {x.count}</span>)}</span>
                      <Link to={`/results?year=${t.year}`} aria-label={tr('All results of {year}', { year: t.year })} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700">
                        {tr('All')} <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                    </div>
                  )}
                  {data.top.length > 0 ? (
                    <ul className="mt-4 space-y-2 border-t border-ink-100 pt-4 dark:border-white/5">
                      <li className="muted mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"><Trophy className="h-3.5 w-3.5" />{tr('Top results')}</li>
                      {data.top.map((s) => (
                        <li key={s.id}>
                          <Link to={`/students/${s.slug}`} className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-ink-50 dark:hover:bg-white/5">
                            <Avatar name={s.fullName} photo={s.photo} size={36} rounded="rounded-lg" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{s.fullName}</span>
                              <span className="block text-xs font-bold text-brand-600 dark:text-brand-400">{tx(EXAMS[s.examType].short)} {formatScore(s.examType, s.finalScore)}</span>
                            </span>
                            {s.isDemo && <DemoBadge />}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="muted mt-3 text-sm">{status === 'ready' ? tr('No results published for this year.') : `${tr('Loading')}…`}</p>
                  )}
                  <div className="mt-4 grid grid-cols-3 gap-2" aria-label={tr('Photos')}>
                    {[0, 1, 2].map((k) => (
                      <div key={k} className="grid aspect-square place-items-center rounded-xl bg-gradient-to-br from-ink-50 to-ink-100 text-ink-300 dark:from-white/[0.03] dark:to-white/[0.06] dark:text-ink-600">
                        <Camera className="h-5 w-5" aria-hidden />
                      </div>
                    ))}
                  </div>
                  <p className="muted mt-2 text-center text-[11px]">{tr('Space for memory photos')}</p>
                </div>
              </motion.div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
