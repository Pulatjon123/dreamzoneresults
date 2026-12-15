import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import type { TimelineYear } from '@/types';
import { useSiteData } from '@/data/store';
import { ConfirmDialog, PageTitle, Toggle, useRun, useToast } from './adminUi';

export default function AdminTimeline() {
  const { data, setTimeline } = useSiteData();
  const toast = useToast();
  const run = useRun();
  const [draft, setDraft] = useState<TimelineYear[]>(data.timeline);
  const [toDelete, setToDelete] = useState<number | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(data.timeline);

  useEffect(() => setDraft(data.timeline), [data.timeline]);

  const patch = (idx: number, p: Partial<TimelineYear>) => setDraft((d) => d.map((t, i) => (i === idx ? { ...t, ...p } : t)));
  const addYear = () => {
    const next = draft.length ? Math.max(...draft.map((t) => t.year)) + 1 : new Date().getFullYear();
    setDraft((d) => [...d, { year: next, title: '', milestones: [''], isDemo: false }]);
  };
  const save = async () => {
    const cleaned = draft.map((t) => ({ ...t, title: t.title.trim() || String(t.year), milestones: t.milestones.map((m) => m.trim()).filter(Boolean) }));
    const years = cleaned.map((t) => t.year);
    if (new Set(years).size !== years.length) return toast('error', 'The same year is entered twice');
    if (years.some((y) => !Number.isInteger(y) || y < 2000 || y > 2100)) return toast('error', 'Invalid year');
    await run(() => setTimeline(cleaned), 'Timeline saved');
  };

  return (
    <>
      <PageTitle title="Timeline" subtitle="A title and key milestones for each year. Result counts are calculated automatically from the students."
        action={<div className="flex gap-2">
          <button className="btn-secondary" onClick={addYear}><Plus className="h-4 w-4" />Add year</button>
          <button className="btn-primary" onClick={save} disabled={!dirty}><Save className="h-4 w-4" />Save</button>
        </div>} />
      {dirty && <p className="mb-4 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">You have unsaved changes.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {draft.map((t, idx) => (
          <div key={idx} className="card space-y-4 p-5">
            <div className="flex items-end gap-3">
              <div className="w-28">
                <label className="label" htmlFor={`y-${idx}`}>Year</label>
                <input id={`y-${idx}`} type="number" className="input font-display font-bold" value={Number.isNaN(t.year) ? "" : t.year}
                  onChange={(e) => patch(idx, { year: e.target.valueAsNumber })} />
              </div>
              <div className="flex-1">
                <label className="label" htmlFor={`t-${idx}`}>Title</label>
                <input id={`t-${idx}`} className="input" value={t.title} onChange={(e) => patch(idx, { title: e.target.value })} />
              </div>
              <button className="btn-ghost h-11 w-11 p-0 text-rose-600" onClick={() => setToDelete(idx)} aria-label={`Delete ${t.year}`}><Trash2 className="h-4 w-4" /></button>
            </div>
            <div>
              <span className="label">Key milestones</span>
              <ul className="space-y-2">
                {t.milestones.map((m, i) => (
                  <li key={i} className="flex gap-2">
                    <label className="sr-only" htmlFor={`m-${idx}-${i}`}>Milestone {i + 1}</label>
                    <input id={`m-${idx}-${i}`} className="input py-2.5" value={m}
                      onChange={(e) => patch(idx, { milestones: t.milestones.map((x, j) => (j === i ? e.target.value : x)) })} />
                    <button className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={() => patch(idx, { milestones: t.milestones.filter((_, j) => j !== i) })} aria-label="Remove milestone"><X className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
              <button className="btn-ghost mt-2 px-2 text-xs" onClick={() => patch(idx, { milestones: [...t.milestones, ''] })}><Plus className="h-3.5 w-3.5" />Add milestone</button>
            </div>
            <Toggle label="Demo (sample)" description="Turn off for real information" checked={t.isDemo} onChange={(v) => patch(idx, { isDemo: v })} />
          </div>
        ))}
      </div>
      <ConfirmDialog open={toDelete !== null} onClose={() => setToDelete(null)} title="Delete year" text={`${toDelete !== null ? draft[toDelete]?.year : ""} will be removed from the timeline (after you click Save).`}
        onConfirm={() => setDraft((d) => d.filter((_, i) => i !== toDelete))} />
    </>
  );
}
