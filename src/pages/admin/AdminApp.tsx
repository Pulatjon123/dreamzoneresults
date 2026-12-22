import { NavLink, Route, Routes, Link, Navigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CalendarRange, GraduationCap, Inbox, LayoutDashboard, Loader2, LogOut, Settings, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { useSiteData } from '@/data/store';
import { useSeo } from '@/hooks/useSeo';
import { cn } from '@/lib/utils';
import { LogoMark } from '@/components/LogoMark';
import { ThemeToggle } from '@/components/Layout';
import { ToastProvider } from './adminUi';
import { AdminLogin } from './Login';
import AdminDashboard from './Dashboard';
import AdminStudents from './Students';
import AdminTeachers from './Teachers';
import AdminTimeline from './TimelineAdmin';
import AdminLeads from './Leads';
import AdminSettings from './Settings';
import AdminAccounts from './Admins';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/teachers', label: 'Teachers', icon: GraduationCap },
  { to: '/admin/timeline', label: 'Timeline', icon: CalendarRange },
  { to: '/admin/requests', label: 'Requests', icon: Inbox, badge: true },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
  { to: '/admin/admins', label: 'Admins', icon: ShieldCheck, ownerOnly: true },
];

export default function AdminApp() {
  useSeo('Admin panel');
  const { data, saveError, mode, isStaff, isOwner, authReady, user, signOut, status, error, reload } = useSiteData();
  const newLeads = data.leads.filter((l) => l.status === 'new').length;

  if (mode === 'supabase' && !authReady)
    return <div className="grid min-h-screen place-items-center"><Loader2 className="h-7 w-7 animate-spin text-brand-600" /></div>;
  if (mode === 'supabase' && !isStaff) return <AdminLogin />;
  // A published build without a database has no password protection, so it gets no admin panel at all.
  if (mode === 'local' && import.meta.env.PROD)
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div className="max-w-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-4 text-xl font-extrabold">Admin panel closed</h1>
          <p className="muted mt-2 text-sm">The website must be connected to the database (Supabase) to sign in with a password.</p>
          <Link to="/" className="btn-secondary mt-5 inline-flex"><ArrowLeft className="h-4 w-4" />Back to website</Link>
        </div>
      </div>
    );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-ink-50/60 dark:bg-ink-950">
        <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur-xl dark:border-white/5 dark:bg-ink-950/90">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <Link to="/admin" className="flex items-center gap-2">
              <LogoMark size={32} />
              <span className="font-display font-extrabold uppercase tracking-wide">{data.brand.name}</span>
              <span className="rounded-md bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Admin</span>
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
              {user && (
                <button className="btn-ghost px-3 text-sm" onClick={signOut} title={user.email ?? ''}>
                  <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span>
                </button>
              )}
              <Link to="/" className="btn-ghost px-3 text-sm"><ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">Back to website</span></Link>
            </div>
          </div>
          {/* Mobile tabs */}
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden" aria-label="Admin sections">
            {NAV.filter((n) => !("ownerOnly" in n) || isOwner).map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) => cn('flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium', isActive ? 'bg-brand-600 text-white' : 'text-ink-600 dark:text-ink-300')}>
                <n.icon className="h-4 w-4" />{n.label}{n.badge && newLeads > 0 && <span className="rounded-full bg-emerald-500 px-1.5 text-[10px] text-white">{newLeads}</span>}
              </NavLink>
            ))}
          </nav>
        </header>

        <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
          <aside className="hidden w-56 shrink-0 lg:block">
            <nav className="sticky top-20 space-y-1" aria-label="Admin sections">
              {NAV.filter((n) => !("ownerOnly" in n) || isOwner).map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end}
                  className={({ isActive }) => cn('flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-white text-brand-700 shadow-soft dark:bg-white/5 dark:text-brand-300' : 'text-ink-600 hover:bg-white/70 dark:text-ink-300 dark:hover:bg-white/5')}>
                  <n.icon className="h-4 w-4" />
                  <span className="flex-1">{n.label}</span>
                  {n.badge && newLeads > 0 && <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{newLeads}</span>}
                </NavLink>
              ))}
            </nav>
          </aside>

          <main className="min-w-0 flex-1">
            {mode === 'local' && (
              <div role="note" className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p><strong>Prototype mode — not password-protected.</strong> Changes are saved only in this browser and are not visible to other visitors.</p>
              </div>
              )}
            {status === 'error' && (
              <div role="alert" className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0" /><p className="flex-1">Could not connect to the database: {error}</p>
                <button className="btn-secondary px-3 py-1.5 text-xs" onClick={reload}>Try again</button>
              </div>
            )}
            {saveError && (
              <div role="alert" className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><p>{saveError}</p>
              </div>
            )}
            <Routes>
              <Route index element={<AdminDashboard />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="teachers" element={<AdminTeachers />} />
              <Route path="timeline" element={<AdminTimeline />} />
              <Route path="requests" element={<AdminLeads />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="admins" element={<AdminAccounts />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
