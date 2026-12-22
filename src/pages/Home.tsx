import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, BadgeCheck, CalendarRange, Star, TrendingUp, Users } from 'lucide-react';
import { useMemo } from 'react';
import { useMainStudents, useStudents } from '@/data/StudentsContext';
import { useBrand } from '@/data/store';
import { Rich, useI18n } from '@/i18n';
import { useSeo } from '@/hooks/useSeo';
import { featured, headlineStats } from '@/lib/stats';
import { formatScore, EXAMS } from '@/lib/exams';
import { Avatar, CardSkeleton, Counter, DemoBadge, DemoNotice, ErrorState, Reveal, SectionHeading } from '@/components/ui';
import { FeaturedCard } from '@/components/StudentCard';
import { ThanksMarquee } from '@/components/ThanksWall';
import { CertificateMarquee } from '@/components/CertificateMarquee';
import { BookLessonButton, BookLessonCard } from '@/components/BookLesson';
import { useThanks } from '@/data/thanks';
import type { Student } from '@/types';
import { LOGO } from '@/config/logo';
import { LogoMark } from '@/components/LogoMark';

function HeroVisual({ top }: { top: Student[] }) {
  const { t, tx } = useI18n();
  const [a, b, c] = top;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]" aria-hidden>
      <div className="absolute inset-6 rounded-[2.5rem] bg-gradient-to-br from-brand-600 to-brand-400 opacity-90 dark:opacity-70" />
      <div className="absolute inset-6 rounded-[2.5rem] bg-grid opacity-30 [background-size:32px_32px]" />
      <svg className="absolute bottom-10 left-10 h-40 w-40 text-white/15" viewBox="0 0 100 100" aria-hidden><g fill="currentColor"><path d={LOGO.upper} /><path d={LOGO.lower} /><path d={LOGO.bird} /></g></svg>
      <LogoMark size={56} className="absolute right-12 top-12 ring-4 ring-white/40 rounded-full" />
      <div className="absolute -inset-4 -z-10 rounded-full bg-brand-400/20 blur-3xl" />

      {a && (
        <div className="absolute left-1/2 top-1/2 w-[74%] -translate-x-1/2 -translate-y-1/2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
          <div className="card p-5 shadow-lift">
            <div className="flex items-center gap-3">
              <Avatar name={a.fullName} photo={a.photo} size={52} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold text-ink-900 dark:text-white">{a.fullName}</div>
                <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"><BadgeCheck className="h-3.5 w-3.5" />{t('Verified')}</div>
              </div>
              {a.isDemo && <DemoBadge />}
            </div>
            <div className="mt-5 flex items-end justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-400">{tx(EXAMS[a.examType].label)}</div>
                <div className="font-display text-5xl font-extrabold text-brand-600 dark:text-brand-400">{formatScore(a.examType, a.finalScore)}</div>
              </div>
              <div className="text-right text-xs text-ink-500 dark:text-ink-400">
                {a.startingScore !== null && <div>{formatScore(a.examType, a.startingScore)} → {formatScore(a.examType, a.finalScore)}</div>}
                {a.studyDurationMonths !== null && <div>{t('in {n} months', { n: a.studyDurationMonths })}</div>}
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400" initial={{ width: 0 }} animate={{ width: `${(a.finalScore / EXAMS[a.examType].max) * 100}%` }} transition={{ delay: 0.7, duration: 1.2 }} />
            </div>
          </div>
        </motion.div>
        </div>
      )}

      {b && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="absolute left-0 top-6"><div className="animate-float">
          <div className="card flex items-center gap-3 px-4 py-3 shadow-lift">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10"><TrendingUp className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-ink-500 dark:text-ink-400">{b.fullName.split(' ')[0]} · {tx(EXAMS[b.examType].short)}</div>
              <div className="font-display text-lg font-extrabold text-ink-900 dark:text-white">{b.startingScore !== null && <>{formatScore(b.examType, b.startingScore)} → </>}{formatScore(b.examType, b.finalScore)}</div>
            </div>
          </div>
        </div>
        </motion.div>
      )}

      {c && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 }} className="absolute bottom-4 right-0"><div className="animate-float [animation-delay:1.5s]">
          <div className="card flex items-center gap-3 px-4 py-3 shadow-lift">
            <Avatar name={c.fullName} photo={c.photo} size={40} rounded="rounded-xl" />
            <div>
              <div className="text-xs text-ink-500 dark:text-ink-400">{tx(EXAMS[c.examType].label)}</div>
              <div className="font-display text-lg font-extrabold text-brand-600 dark:text-brand-400">{formatScore(c.examType, c.finalScore)}</div>
            </div>
          </div>
        </div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="absolute bottom-16 left-2 hidden sm:block"><div className="animate-float [animation-delay:3s]">
        <div className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-800 shadow-lift dark:bg-ink-800 dark:text-white">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {t('Published with consent')}
        </div>
      </div>
        </motion.div>
    </div>
  );
}

export default function Home() {
  const { t, tx } = useI18n();
  const BRAND = useBrand();
  useSeo(t('Student results'), t('See the real results our students have achieved.'));
  const { students, status, error, reload } = useMainStudents();
  // The numbers cover every exam; the rest of this page shows no CEFR results.
  const { students: all } = useStudents();
  const stats = useMemo(() => headlineStats(all), [all]);
  const top = useMemo(() => featured(students, 6), [students]);
  const { thanks } = useThanks();
  const hasDemo = students.some((s) => s.isDemo);

  const statItems = [
    { icon: Users, label: t('Successful students'), value: stats.people, decimals: 0, suffix: '' },
    { icon: TrendingUp, label: t('Average IELTS score'), value: stats.avgIelts, decimals: 1, suffix: '' },
    { icon: Award, label: t('Highest IELTS'), value: stats.highestIelts, decimals: 1, suffix: '' },
    { icon: CalendarRange, label: t('Years of experience'), value: stats.years, decimals: 0, suffix: t('+ yrs') },
    ...(stats.cefrCount ? [
      { icon: TrendingUp, label: t('Average CEFR score'), value: stats.avgCefr, decimals: 1, suffix: '/75' },
      { icon: Award, label: t('Highest CEFR'), value: stats.highestCefr, decimals: 0, suffix: '/75' },
    ] : []),
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="container relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow">
              {t('Since {year} · {city}', { year: BRAND.foundedYear, city: tx(BRAND.city) })}
            </motion.span>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.6 }}
              className="mt-6 text-[2.5rem] font-extrabold leading-[1.05] sm:text-6xl lg:text-[4.1rem]">
              <Rich className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent" text={t('Every result is the start of a *bigger dream*.')} />
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.6 }} className="muted mt-6 max-w-xl text-lg">
              {t('See the real results our students have achieved.')}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <BookLessonButton className="px-6 py-4 text-base">{t('Book a free lesson')} <ArrowRight className="h-4 w-4" /></BookLessonButton>
              <Link to="/results" className="btn-secondary px-6 py-4 text-base">{t('See the results')}</Link>
            </motion.div>
          </div>
          {status === 'ready' ? <HeroVisual top={top} /> : <div className="skeleton mx-auto aspect-square w-full max-w-[460px] rounded-[2.5rem]" />}
        </div>
      </section>

      {/* STATS */}
      <section className="container pb-8">
        {hasDemo && <DemoNotice className="mb-6">{t('The figures below are calculated automatically from sample records — they are not real statistics.')}</DemoNotice>}
        <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${statItems.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
          {statItems.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <div className="card h-full p-5 sm:p-6">
                <s.icon className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden />
                <div className="mt-4 font-display text-3xl font-extrabold text-ink-900 dark:text-white sm:text-4xl">
                  {status === 'ready' ? <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} /> : <span className="skeleton inline-block h-9 w-16" />}
                </div>
                <div className="muted mt-1 text-sm">{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="muted mt-3 text-right text-xs">
          <Link to="/statistics" className="inline-block py-2 text-sm hover:underline sm:inline sm:py-0 sm:text-xs">{t('Full statistics')} →</Link>
        </p>
      </section>

      {/* OUR RESULTS — real certificates, top 30, three moving rows */}
      {status === 'ready' && students.some((s) => s.certificateImage) && (
        <section className="section overflow-hidden">
          <div className="container">
            <SectionHeading center eyebrow={t('Certificates')} title={t('Our results')} />
          </div>
          <Reveal>
            <CertificateMarquee students={students} />
          </Reveal>
          <div className="container mt-8 text-center">
            <Link to="/results" className="btn-secondary">{t('See all results')} <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
      )}

      {/* FEATURED */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow={t('Featured')} title={t('Top results')}
            action={<Link to="/results" className="btn-secondary self-start sm:self-auto">{t('All results')} <ArrowRight className="h-4 w-4" /></Link>} />
          {status === 'error' ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {status === 'loading'
                ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
                : top.map((s, i) => (
                    <Reveal key={s.id} delay={(i % 3) * 0.06}>
                      <FeaturedCard s={s} />
                    </Reveal>
                  ))}
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS — kept separate from the results */}
      {thanks.length > 0 && (
        <section className="section overflow-hidden bg-ink-50/60 dark:bg-ink-900/40">
          <div className="container">
            <SectionHeading
              center
              eyebrow={t('In their own words')}
              title={t('Testimonials')}
              subtitle={t('What students wrote to their teachers the day their results came out.')}
            />
          </div>
          <Reveal>
            <ThanksMarquee thanks={thanks} />
          </Reveal>
          <div className="container mt-8 text-center">
            <Link to="/testimonials" className="btn-secondary">
              {t('Read all {n} testimonials', { n: thanks.length })} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section">
        <div className="container">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-800 via-brand-600 to-brand-400 px-6 py-12 text-white sm:px-12 sm:py-16 dark:ring-1 dark:ring-white/10">
            <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <h2 className="text-3xl font-extrabold text-white sm:text-5xl">{t('Make the next result yours.')}</h2>
                <p className="mt-4 max-w-md text-lg text-brand-50/90">{t('Book a free trial lesson: we’ll assess your level and build a personal plan.')}</p>
              </div>
              <div className="rounded-2xl bg-white p-6 text-ink-900 dark:bg-ink-850 dark:text-white sm:p-8">
                <BookLessonCard />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
