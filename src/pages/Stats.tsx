import { useMemo, type ReactNode } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Award, Gauge, Timer, TrendingUp, Users } from 'lucide-react';
import { useStudents } from '@/data/StudentsContext';
import { useI18n } from '@/i18n';
import { useSeo } from '@/hooks/useSeo';
import { useTheme } from '@/hooks/useTheme';
import { cefrDistribution, headlineStats, ieltsDistribution, perYear } from '@/lib/stats';
import { Counter, DemoNotice, ErrorState, Reveal } from '@/components/ui';
import { cn } from '@/lib/utils';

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

function ChartTooltip({ active, payload, label, value, title }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; value: (n: number) => string; title?: (label: string) => string }) {
  if (!active || !payload?.length || payload[0].value === null) return null;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 text-sm shadow-lift dark:border-white/10 dark:bg-ink-850">
      <div className="muted text-xs">{title && label ? title(label) : label}</div>
      <div className="font-semibold text-ink-900 dark:text-white">{value(payload[0].value)}</div>
    </div>
  );
}

function ChartCard({ title, subtitle, children, table, className }: { className?: string; title: string; subtitle?: string; children: ReactNode; table: { head: [string, string]; rows: Array<[string, string | number]> } }) {
  const { t } = useI18n();
  return (
    <Reveal className={cn('h-full', className)}>
      <figure className="card flex h-full flex-col p-5 sm:p-6">
        <figcaption>
          <h2 className="text-base font-bold">{title}</h2>
          {subtitle && <p className="muted mt-0.5 text-xs">{subtitle}</p>}
        </figcaption>
        <div className="mt-5 h-60 w-full shrink-0">{children}</div>
        <div className="flex-1" />
        <details className="mt-3 text-sm">
          <summary className="muted cursor-pointer text-xs phone:py-2 font-medium hover:text-ink-900 dark:hover:text-white">{t('Table view')}</summary>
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
  const { t } = useI18n();
  useSeo(t('Statistics'), t('Statistics calculated automatically from student records.'));
  const { students, status, error, reload } = useStudents();
  const c = useChartTheme();

  const h = useMemo(() => headlineStats(students), [students]);
  const years = useMemo(() => perYear(students), [students]);
  const dist = useMemo(() => ieltsDistribution(students), [students]);
  const cefrDist = useMemo(() => cefrDistribution(students), [students]);

  if (status === 'error') return <div className="container py-16"><ErrorState message={error} onRetry={reload} /></div>;
  const ready = status === 'ready';

  const axis = { stroke: c.axis, fontSize: 12, tickLine: false, axisLine: false } as const;
  const tiles: Array<{ icon: typeof Users; label: string; value: number | null; d: number; prefix?: string; suffix?: string; note?: string }> = [
    { icon: Users, label: t('Successful students'), value: h.people, d: 0 },
    { icon: TrendingUp, label: t('Average IELTS'), value: h.avgIelts, d: 1 },
    { icon: Award, label: t('Highest IELTS'), value: h.highestIelts, d: 1 },
    { icon: Gauge, label: t('Median IELTS'), value: h.medianIelts, d: 1 },
    { icon: TrendingUp, label: t('Average gain (IELTS)'), value: h.avgIeltsGain, d: 1, prefix: '+', note: h.ieltsGainCount < h.ieltsCount ? t('from {n} of {total} with a published starting score', { n: h.ieltsGainCount, total: h.ieltsCount }) : undefined },
    ...(h.cefrCount ? [
      { icon: TrendingUp, label: t('Average CEFR score'), value: h.avgCefr, d: 1, suffix: '/75' },
      { icon: Award, label: t('Highest CEFR'), value: h.highestCefr, d: 0, suffix: '/75' },
    ] : []),
    { icon: Timer, label: t('Average study time'), value: h.avgMonths, d: 1, suffix: t(' mo'), note: h.monthsCount < h.total ? (h.monthsCount ? t('from {n} of {total} records', { n: h.monthsCount, total: h.total }) : t('not published yet')) : undefined },
  ];

  return (
    <section className="container py-12 sm:py-16">
      <header className="max-w-3xl">
        <span className="eyebrow">{t('Impact')}</span>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">{t('Statistics')}</h1>
        <p className="muted mt-3 text-lg">{t('Every number is calculated automatically from the student records — not just top scores, but averages, medians and lower results too.')}</p>
      </header>
      {students.some((s) => s.isDemo) && <DemoNotice className="mt-6">{t('These statistics are calculated from {n} sample records. The charts update automatically when real data is added.', { n: students.length })}</DemoNotice>}

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="card p-4 sm:p-5">
            <tile.icon className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
            <div className="mt-3 font-display text-2xl font-extrabold text-ink-900 dark:text-white sm:text-3xl">
              {!ready ? <span className="skeleton inline-block h-8 w-12" /> : tile.value === null ? <span className="text-ink-300 dark:text-ink-500">—</span> : <>{tile.prefix}<Counter value={tile.value} decimals={tile.d} suffix={tile.suffix} /></>}
            </div>
            <div className="muted mt-1 text-xs sm:text-sm">{tile.label}</div>
            {tile.note && <div className="mt-1 text-[11px] leading-snug text-ink-400">{tile.note}</div>}
          </div>
        ))}
      </div>

      {ready && (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <ChartCard title={t('Results per year')} subtitle={t('All exams, published results')} table={{ head: [t('Year'), t('Results')], rows: years.map((y) => [y.year, y.count]) }}>
            <ResponsiveContainer>
              <BarChart data={years} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={c.grid} />
                <XAxis dataKey="year" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip cursor={{ fill: c.cursor }} content={<ChartTooltip value={(n) => t('results: {n}', { n })} />} />
                <Bar dataKey="count" fill={c.mark} radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title={t('Average IELTS score per year')} subtitle={t('IELTS results only; years without results are not shown')} table={{ head: [t('Year'), t('Average (n)')], rows: years.map((y) => [y.year, y.avgIelts === null ? '—' : `${y.avgIelts} (${y.ieltsCount})`]) }}>
            <ResponsiveContainer>
              <LineChart data={years} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={c.grid} />
                <XAxis dataKey="year" {...axis} />
                <YAxis domain={[4, 9]} ticks={[4, 5, 6, 7, 8, 9]} {...axis} />
                <Tooltip cursor={{ stroke: c.axis, strokeDasharray: '3 3' }} content={<ChartTooltip value={(n) => t('band {n}', { n })} />} />
                <Line type="linear" dataKey="avgIelts" stroke={c.mark} strokeWidth={2} connectNulls={false}
                  dot={{ r: 4, fill: c.mark, stroke: c.surface, strokeWidth: 2 }} activeDot={{ r: 6, stroke: c.surface, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard className={cefrDist.length ? undefined : 'lg:col-span-2'} title={t('IELTS final score distribution')} subtitle={`n = ${h.ieltsCount}`} table={{ head: [t('Band'), t('Students')], rows: dist.map((d) => [d.band, d.count]) }}>
            <ResponsiveContainer>
              <BarChart data={dist} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke={c.grid} />
                <XAxis dataKey="band" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip cursor={{ fill: c.cursor }} content={<ChartTooltip value={(n) => t('students: {n}', { n })} title={(b) => t('Band {n}', { n: b })} />} />
                <Bar dataKey="count" fill={c.mark} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {cefrDist.length > 0 && (
            <ChartCard title={t('CEFR final score distribution')} subtitle={`n = ${h.cefrCount}`} table={{ head: [t('Score'), t('Students')], rows: cefrDist.map((d) => [d.score, d.count]) }}>
              <ResponsiveContainer>
                <BarChart data={cefrDist} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barCategoryGap={2}>
                  <CartesianGrid vertical={false} stroke={c.grid} />
                  <XAxis dataKey="score" {...axis} />
                  <YAxis allowDecimals={false} {...axis} />
                  <Tooltip cursor={{ fill: c.cursor }} content={<ChartTooltip value={(n) => t('students: {n}', { n })} title={(b) => `${b}/75`} />} />
                  <Bar dataKey="count" fill={c.mark} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}
        </div>
      )}

      <p className="muted mt-6 text-xs">
        {t('Method: only records published with the student’s consent. Averages are arithmetic means, rounded to one decimal.')}
      </p>
    </section>
  );
}
