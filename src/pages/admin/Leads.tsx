import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, EyeOff, Inbox, Phone, RotateCcw, Trash2 } from 'lucide-react';
import type { Lead } from '@/types';
import { useSiteData } from '@/data/store';
import { phoneHref } from '@/config/brand';
import { cn } from '@/lib/utils';
import { ConfirmDialog, PageTitle, useRun } from './adminUi';

type Tab = 'new' | 'registration' | 'removal-request' | 'all';
const TABS: Record<Tab, string> = { new: 'New', registration: 'Registrations', 'removal-request': 'Removal requests', all: 'All' };

const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function AdminLeads() {
  const { data, patchLead, deleteLead, patchStudent } = useSiteData();
  const run = useRun();
  const [tab, setTab] = useState<Tab>('new');
  const [toDelete, setToDelete] = useState<Lead | null>(null);

  const list = useMemo(
    () => data.leads.filter((l) => tab === 'all' || (tab === 'new' ? l.status === 'new' : l.kind === tab)),
    [data.leads, tab],
  );
  const student = (slug?: string) => (slug ? data.students.find((s) => s.slug === slug) : undefined);

  async function hideStudent(l: Lead) {
    const s = student(l.slug);
    if (!s) return;
    const ok = await run(() => patchStudent(s.id, { hasConsent: false }), `${s.fullName} is now hidden from the website`);
    if (ok) await run(() => patchLead(l.id, { status: 'done' }));
  }

  return (
    <>
      <PageTitle title="Requests" subtitle="Registrations and “Remove my result” requests sent through the website forms." />
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(Object.keys(TABS) as Tab[]).map((k) => {
          const n = data.leads.filter((l) => k === 'all' || (k === 'new' ? l.status === 'new' : l.kind === k)).length;
          return (
            <button key={k} className={cn('chip py-2 sm:py-1.5', tab === k && 'chip-active')} onClick={() => setTab(k)} aria-pressed={tab === k}>
              {TABS[k]} <span className="tabular-nums opacity-70">{n}</span>
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <div className="card px-6 py-14 text-center">
          <Inbox className="mx-auto h-8 w-8 text-ink-300" />
          <p className="mt-3 font-semibold">No requests</p>
          <p className="muted mt-1 text-sm">Fill in a form on the website — the request will appear here.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2">
          {list.map((l) => {
            const s = student(l.slug);
            return (
              <li key={l.id} className={cn('card p-4', l.status === 'done' && 'opacity-60')}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{l.fullName}</span>
                      <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-bold', l.kind === 'registration' ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300')}>
                        {l.kind === 'registration' ? 'Registration' : 'Removal'}
                      </span>
                      {l.status === 'new' && <span className="h-2 w-2 rounded-full bg-emerald-500" title="New" />}
                    </div>
                    <div className="muted mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      <a href={phoneHref(l.phone)} className="inline-flex items-center gap-1 font-medium text-ink-700 hover:text-brand-600 dark:text-ink-200"><Phone className="h-3.5 w-3.5" />{l.phone}</a>
                      {l.course && <span>Course: {l.course}</span>}
                      <span>{fmt(l.createdAt)}</span>
                    </div>
                    {l.slug && (
                      <p className="mt-2 text-xs">Profile: {s ? <Link to={`/admin/students`} className="font-semibold text-brand-600 hover:underline">{s.fullName}</Link> : <code>{l.slug}</code>}{s && !s.hasConsent && <span className="muted"> (already hidden)</span>}</p>
                    )}
                    {l.message && <p className="mt-2 rounded-lg bg-ink-50 px-3 py-2 text-sm dark:bg-white/[0.04]">{l.message}</p>}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {l.kind === 'removal-request' && s?.hasConsent && (
                      <button className="btn-secondary px-3 py-2 text-xs" onClick={() => hideStudent(l)}><EyeOff className="h-3.5 w-3.5" />Hide profile</button>
                    )}
                    <button className="btn-ghost px-3 py-2 text-xs" onClick={() => run(() => patchLead(l.id, { status: l.status === 'new' ? 'done' : 'new' }))}>
                      {l.status === 'new' ? <><Check className="h-3.5 w-3.5" />Mark as done</> : <><RotateCcw className="h-3.5 w-3.5" />Mark as new</>}
                    </button>
                    <button className="btn-ghost h-11 w-11 p-0 sm:h-9 sm:w-9 text-rose-600" onClick={() => setToDelete(l)} aria-label="Delete request"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} title="Delete request" text={`${toDelete?.fullName}’s request will be deleted.`}
        onConfirm={() => toDelete && run(() => deleteLead(toDelete.id), 'Request deleted')} />
    </>
  );
}
