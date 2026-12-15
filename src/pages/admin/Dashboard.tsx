import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, EyeOff, FlaskConical, Inbox, Plus, TrendingUp, Users } from 'lucide-react';
import { useSiteData } from '@/data/store';
import { headlineStats, perYear } from '@/lib/stats';
import { PageTitle } from './adminUi';

export default function AdminDashboard() {
  const { data } = useSiteData();
  const pub = data.students.filter((s) => s.hasConsent);
  const h = headlineStats(pub);
  const years = perYear(pub);
  const newLeads = data.leads.filter((l) => l.status === 'new');
  const tiles = [
    { icon: Users, label: 'Results on the website', value: pub.length, to: '/admin/students' },
    { icon: EyeOff, label: 'Hidden (no consent)', value: data.students.length - pub.length, to: '/admin/students' },
    { icon: BadgeCheck, label: 'Not verified', value: data.students.filter((s) => !s.isVerified).length, to: '/admin/students' },
    { icon: Inbox, label: 'New requests', value: newLeads.length, to: '/admin/requests' },
  ];
  const maxCount = Math.max(1, ...years.map((y) => y.count));

  return (
    <>
      <PageTitle title="Dashboard" subtitle="Add and manage everything on the website from here."
        action={<Link to="/admin/students?new=1" className="btn-primary"><Plus className="h-4 w-4" />Add a new result</Link>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} to={t.to} className="card p-4 transition hover:shadow-lift">
            <t.icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <div className="mt-3 font-display text-3xl font-extrabold text-ink-900 dark:text-white">{t.value}</div>
            <div className="muted text-xs">{t.label}</div>
          </Link>
        ))}
      </div>

      {data.students.some((s) => s.isDemo) && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200 sm:flex-row sm:items-center">
          <FlaskConical className="h-5 w-5 shrink-0" />
          <p className="flex-1">The website still has {data.students.filter((s) => s.isDemo).length} <strong>demo</strong> results. Once you add real results, remove them with one button in Settings.</p>
          <Link to="/admin/settings" className="btn-secondary px-3 py-2 text-xs">Settings</Link>
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="flex items-center gap-2 font-bold"><TrendingUp className="h-4 w-4 text-brand-600" />Statistics by year</h2>
          <p className="muted text-xs">Calculated automatically from the published results — no manual entry needed.</p>
          <table className="mt-4 w-full text-sm">
            <thead className="muted text-left text-xs"><tr><th className="pb-2 font-medium">Year</th><th className="pb-2 font-medium">Results</th><th className="pb-2 text-right font-medium">Avg. IELTS</th></tr></thead>
            <tbody>
              {years.map((y) => (
                <tr key={y.year} className="border-t border-ink-100 dark:border-white/5">
                  <td className="py-2 font-semibold">{y.year}</td>
                  <td className="py-2">
                    <span className="flex items-center gap-2">
                      <span className="h-1.5 rounded-full bg-brand-500" style={{ width: `${(y.count / maxCount) * 120}px` }} />
                      <span className="tabular-nums">{y.count}</span>
                    </span>
                  </td>
                  <td className="py-2 text-right tabular-nums">{y.avgIelts ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted mt-3 text-xs">Average IELTS: <strong>{h.avgIelts}</strong> · Highest: <strong>{h.highestIelts}</strong> · Median: <strong>{h.medianIelts}</strong></p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold"><Inbox className="h-4 w-4 text-brand-600" />Latest requests</h2>
            <Link to="/admin/requests" className="text-xs font-semibold text-brand-600 hover:underline">All <ArrowRight className="inline h-3 w-3" /></Link>
          </div>
          {data.leads.length === 0 ? (
            <p className="muted mt-6 text-center text-sm">No requests yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink-100 dark:divide-white/5">
              {data.leads.slice(0, 5).map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate"><strong>{l.fullName}</strong> <span className="muted">· {l.kind === 'registration' ? (l.course || 'Registration') : 'Removal'}</span></span>
                  {l.status === 'new' && <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" title="New" />}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
