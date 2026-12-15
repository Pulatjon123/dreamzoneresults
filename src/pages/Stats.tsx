import { useMemo, type ReactNode } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Award, BadgeCheck, Gauge, Info, Timer, TrendingUp, Users } from 'lucide-react';
import { useStudents } from '@/data/StudentsContext';
import { useSeo } from '@/hooks/useSeo';
import { useTheme } from '@/hooks/useTheme';
import { examDistribution, headlineStats, ieltsDistribution, perYear, teacherStats } from '@/lib/stats';
import { Counter, DemoNotice, ErrorState, Reveal } from '@/components/ui';

/** Single-series charts only → one brand hue; text always in text inks. */
function useChartTheme() {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  return {
    mark: dark ? '#4bb6fc' : '#0a74d1',
    grid: dark ? 'rgba(255,255,255,0.06)' : '#eceef5',
    axis: dark ? '#8790ac' : '#646e8d',
    surface: dark ? '#0d1122' : '#ffffff',
    cursor: dark ? 'rgba(255,255,255,0.04)' : 'rgba(30,150,240,0.06)',
  };
}

function ChartTooltip({ active, payload, label, unit, labelPrefix = '' }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; unit: string; labelPrefix?: string }) {
  if (!active || !payload?.length || payload[0].value === null) return null;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 text-sm shadow-lift dark:border-white/10 dark:bg-ink-850">
      <div className="muted text-xs">{labelPrefix}{label}</div>
      <div className="font-semibold text-ink-900 dark:text-white">{payload[0].value} {unit}</div>
    </div>
  );
}

function ChartCard({ title, subtitle, children, table }: { title: string; subtitle?: string; children: ReactNode; table: { head: [string, string]; rows: Array<[string, string | number]> } }) {
  return (
    <Reveal className="h-full">
      <figure className="card flex h-full flex-col p-5 sm:p-6">
        <figcaption>
          <h2 className="text-base font-bold">{title}</h2>
          {subtitle && <p className="muted mt-0.5 text-xs">{subtitle}</p>}
        </figcaption>
        <div className="mt-5 h-60 w-full shrink-0">{children}</div>
        <div className="flex-1" />
        <details className="mt-3 text-sm">
          <summary className="muted cursor-pointer text-xs font-medium hover:text-ink-900 dark:hover:text-white">Table view</summary>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="muted"><th className="py-1 font-medium">{table.head[0]}</th><th className="py-1 text-right font-medium">{table.head[1]}</th></tr></thead>
            <tbody>{table.rows.map(([a, b]) => <tr key={a} className="border-t border-ink-100 dark:border-white/5"><td className="py-1">{a}</td><td className="py-1 text-right tabular-nums">{b}</td></tr>)}</tbody>
          </table>
        </details>
      </figure>
    </Reveal>
  );
}

export default function Stats() {
  useSeo('Statistics', 'Transparent statistics calculated automatically from student records.');
  const { students, totalRecords, status, error, reload } = useStudents();
  const c = useChartTheme();

  const h = useMemo(() => headlineStats(students), [students]);
  const years = useMemo(() => perYear(students), [students]);
  const dist = useMemo(() => ieltsDistribution(students), [students]);
  const exams = useMemo(() => examDistribution(students), [students]);
  const teachers = useMemo(() => teacherStats(students), [students]);
  const hidden = totalRecords - students.length;
  const below65 = students.filter((s) => s.examType === 'IELTS' && s.finalScore < 6.5).length;

  if (status === 'error') return <div className="container py-16"><ErrorState message={error} onRetry={reload} /></div>;
  const ready = status === 'ready';

  const axis = { stroke: c.axis, fontSize: 12, tickLine: false, axisLine: false } as const;
  const tiles: Array<{ icon: typeof Users; label: string; value: number | null; d: number; prefix?: string; suffix?: string; note?: string }> = [
    { icon: Users, label: 'Successful students', value: h.total, d: 0 },
    { icon: TrendingUp, label: 'Average IELTS', value: h.avgIelts, d: 1 },
    { icon: Award, label: 'Highest IELTS', value: h.highestIelts, d: 1 },
    { icon: Gauge, label: 'Median IELTS', value: h.medianIelts, d: 1 },
    { icon: TrendingUp, label: 'Average gain (IELTS)', value: h.avgIeltsGain, d: 1, prefix: '+', note: h.ieltsGainCount < h.ieltsCount ? `from ${h.ieltsGainCount} of ${h.ieltsCount} with a published starting score` : undefined },
    { icon: Timer, label: 'Average study time', value: h.avgMonths, d: 1, suffix: ' mo', note: h.monthsCount < h.total ? (h.monthsCount ? `from ${h.monthsCount} of ${h.total} records` : 'not published yet') : undefined },
  ];

  return (
    <section className="container py-12 sm:py-16">
      <header className="max-w-3xl">
        <span className="eyebrow">Impact</span>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Transparent statistics</h1>
        <p className="muted mt-3 text-lg">Every number is calculated automatically from the student records — not just top scores, but averages, medians and lower results too.</p>
      </header>
      {students.some((s) => s.isDemo) && <DemoNotice className="mt-6">These statistics are calculated from {students.length} sample records. The charts update automatically when real data is added.</DemoNotice>}

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
        {tiles.map((t) => (
          <div key={t.label} className="card p-4 sm:p-5">
            <t.icon className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
            <div className="mt-3 font-display text-2xl font-extrabold text-ink-900 dark:text-white sm:text-3xl">
              {!ready ? <span className="skeleton inline-block h-8 w-12" /> : t.value === null ? <span className="text-ink-300 dark:text-ink-500">—</span> : <>{t.prefix}<Counter value={t.value} decimals={t.d} suffix={t.suffix} /></>}
            </div>
            <div className="muted mt-1 text-xs sm:text-sm">{t.label}</div>
            {t.note && <div className="mt-1 text-[11px] leading-snug text-ink-400">{t.note}</div>}
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-3 rounded-2xl border border-ink-100 p-4 text-sm dark:border-white/10"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /><span><strong>{h.verified}</strong> of {h.total} results are checked against certificates.</span></div>
        <div className="flex items-start gap-3 rounded-2xl border border-ink-100 p-4 text-sm dark:border-white/10"><Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /><span><strong>{below65}</strong> IELTS results are below 6.5 — they are included too.</span></div>
        <div className="flex items-start gap-3 rounded-2xl border border-ink-100 p-4 text-sm dark:border-white/10"><Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /><span><strong>{hidden}</strong> students without consent are left out of both the statistics and the website.</span></div>
      </div>

      {ready && (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <ChartCard title="Results per year" subtitle="All exams, published results" table={{ head: ['Year', 'Results'], rows: years.map((y) => [y.year, y.count]) }}>
            <ResponsiveContainer>
              <BarChart data={years} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={c.grid} />
                <XAxis dataKey="year" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip cursor={{ fill: c.cursor }} content={<ChartTooltip unit="results" />} />
                <Bar dataKey="count" fill={c.mark} radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Average IELTS score per year" subtitle="IELTS results only; years without results are not shown" table={{ head: ['Year', 'Average (n)'], rows: years.map((y) => [y.year, y.avgIelts === null ? '—' : `${y.avgIelts} (${y.ieltsCount})`]) }}>
            <ResponsiveContainer>
              <LineChart data={years} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={c.grid} />
                <XAxis dataKey="year" {...axis} />
                <YAxis domain={[4, 9]} ticks={[4, 5, 6, 7, 8, 9]} {...axis} />
                <Tooltip cursor={{ stroke: c.axis, strokeDasharray: '3 3' }} content={<ChartTooltip unit="band" />} />
                <Line type="linear" dataKey="avgIelts" stroke={c.mark} strokeWidth={2} connectNulls={false}
                  dot={{ r: 4, fill: c.mark, stroke: c.surface, strokeWidth: 2 }} activeDot={{ r: 6, stroke: c.surface, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="IELTS final score distribution" subtitle={`n = ${h.ieltsCount}`} table={{ head: ['Band', 'Students'], rows: dist.map((d) => [d.band, d.count]) }}>
            <ResponsiveContainer>
              <BarChart data={dist} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke={c.grid} />
                <XAxis dataKey="band" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip cursor={{ fill: c.cursor }} content={<ChartTooltip unit="students" labelPrefix="Band " />} />
                <Bar dataKey="count" fill={c.mark} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="By exam type" subtitle="Number of published results" table={{ head: ['Exam', 'Results'], rows: exams.map((e) => [e.exam, e.count]) }}>
            <ResponsiveContainer>
              <BarChart data={exams} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke={c.grid} />
                <XAxis type="number" allowDecimals={false} {...axis} />
                <YAxis type="category" dataKey="exam" width={110} {...axis} />
                <Tooltip cursor={{ fill: c.cursor }} content={<ChartTooltip unit="results" />} />
                <Bar dataKey="count" fill={c.mark} radius={[0, 4, 4, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* Teachers */}
      <Reveal>
        <div className="card mt-4 overflow-hidden">
          <div className="p-5 sm:p-6">
            <h2 className="text-base font-bold">Results by teacher</h2>
            <p className="muted mt-0.5 text-xs">“Average gain %” is the difference between starting and final score relative to the exam’s scale, so different exams can be compared.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-y border-ink-100 bg-ink-50/60 text-xs uppercase tracking-wider text-ink-500 dark:border-white/5 dark:bg-white/[0.02] dark:text-ink-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Teacher</th>
                  <th className="px-5 py-3 font-semibold">Subjects</th>
                  <th className="px-5 py-3 text-right font-semibold">Students</th>
                  <th className="px-5 py-3 text-right font-semibold">Avg. IELTS</th>
                  <th className="px-5 py-3 text-right font-semibold">Avg. gain</th>
                  <th className="px-5 py-3 text-right font-semibold">Avg. time</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t.name} className="border-b border-ink-100 last:border-0 dark:border-white/5">
                    <td className="px-5 py-3.5 font-semibold">{t.name}</td>
                    <td className="muted px-5 py-3.5">{t.exams}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{t.students}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{t.avgIeltsFinal ?? '—'}{t.avgIeltsGain !== null && <span className="muted ml-1 text-xs">(+{t.avgIeltsGain})</span>}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">
                      {t.avgGainPct === null ? <span className="muted">—</span> : <span className="inline-flex items-center gap-2">
                        <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10 sm:block"><span className="block h-full rounded-full bg-brand-600 dark:bg-brand-400" style={{ width: `${Math.min(100, t.avgGainPct * 2)}%` }} /></span>
                        {t.avgGainPct}%
                      </span>}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{t.avgMonths === null ? <span className="muted">—</span> : `${t.avgMonths} mo`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Reveal>

      <p className="muted mt-6 text-xs">
        Method: only records with <code>hasConsent = true</code>. Averages are arithmetic means, rounded to one decimal. “Years of experience” = {new Date().getFullYear()} − 2023.
      </p>
    </section>
  );
}
