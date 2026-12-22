import { teachersOf } from '@/lib/utils';
import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import type { Teacher } from '@/types';
import { useSiteData } from '@/data/store';
import { teacherStats } from '@/lib/stats';
import { Avatar, DemoBadge } from '@/components/ui';
import { ConfirmDialog, Field, Modal, PageTitle, Toggle, useRun } from './adminUi';

export default function AdminTeachers() {
  const { data, saveTeacher, deleteTeacher } = useSiteData();
  const run = useRun();
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Teacher>({ name: '', role: '', isDemo: false });
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState<Teacher | null>(null);
  const stats = teacherStats(data.students);
  const countFor = (name: string) => data.students.filter((s) => teachersOf(s.teacher).includes(name)).length;

  const openForm = (t: Teacher | null) => {
    setEditing(t);
    setForm(t ?? { name: '', role: '', isDemo: false });
    setError('');
    setOpen(true);
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (name.length < 3) return setError('Enter the full name');
    if (data.teachers.some((t) => t.name === name && t.name !== editing?.name)) return setError('This teacher already exists');
    const ok = await run(() => saveTeacher({ ...form, name, role: form.role.trim() }, editing?.name), editing ? 'Teacher updated' : 'Teacher added');
    if (ok) setOpen(false);
  }

  return (
    <>
      <PageTitle title="Teachers" subtitle="If you rename a teacher, all of their students are updated too."
        action={<button className="btn-primary" onClick={() => openForm(null)}><Plus className="h-4 w-4" />New teacher</button>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {data.teachers.map((t) => {
          const st = stats.find((x) => x.name === t.name);
          const n = countFor(t.name);
          return (
            <div key={t.name} className="card p-4">
              <div className="flex items-start gap-3">
                <Avatar name={t.name} photo={null} size={44} rounded="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5"><span className="truncate font-semibold">{t.name}</span>{t.isDemo && <DemoBadge />}</div>
                  <div className="muted truncate text-xs">{t.role || '—'}</div>
                </div>
                <button className="btn-ghost h-11 w-11 p-0 sm:h-8 sm:w-8" onClick={() => openForm(t)} aria-label={`Edit ${t.name}`}><Pencil className="h-4 w-4" /></button>
                <button className="btn-ghost h-11 w-11 p-0 sm:h-8 sm:w-8 text-rose-600" onClick={() => setToDelete(t)} aria-label={`Delete ${t.name}`}><Trash2 className="h-4 w-4" /></button>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-ink-50/70 p-2.5 text-center text-xs dark:bg-white/[0.03]">
                <div><dt className="muted">Results</dt><dd className="font-bold">{n}</dd></div>
                <div><dt className="muted">Avg. IELTS</dt><dd className="font-bold">{st?.avgIeltsFinal ?? '—'}</dd></div>
                <div><dt className="muted">Gain</dt><dd className="font-bold">{st && st.avgGainPct !== null ? `${st.avgGainPct}%` : '—'}</dd></div>
              </dl>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit teacher' : 'New teacher'}
        footer={<><button className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button type="submit" form="teacher-form" className="btn-primary"><Save className="h-4 w-4" />Save</button></>}>
        <form id="teacher-form" onSubmit={submit} noValidate className="grid gap-4">
          <Field label="Full name" htmlFor="tf-name" error={error}>
            <input id="tf-name" className="input" value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setError(''); }} />
          </Field>
          <Field label="Subject" htmlFor="tf-role" hint="e.g. IELTS teacher">
            <input id="tf-role" className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </Field>
          <Toggle label="Demo (sample)" checked={form.isDemo} onChange={(v) => setForm({ ...form, isDemo: v })} />
        </form>
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} title="Delete teacher"
        text={toDelete && countFor(toDelete.name) > 0
          ? <>“{toDelete.name}” will be removed from the list. Their {countFor(toDelete.name)} results stay unchanged — you can assign another teacher to them later.</>
          : <>“{toDelete?.name}” will be removed from the list.</>}
        onConfirm={() => toDelete && run(() => deleteTeacher(toDelete.name), 'Teacher deleted')} />
    </>
  );
}
