import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { Student } from '@/types';
import { useSiteData } from '@/data/store';
import { EXAMS, EXAM_TYPES, formatScore } from '@/lib/exams';
import { cn } from '@/lib/utils';
import { Avatar, DemoBadge, VerifiedBadge } from '@/components/ui';
import { ConfirmDialog, PageTitle, useRun } from './adminUi';
import { StudentForm } from './StudentForm';

type Filter = 'all' | 'public' | 'hidden' | 'unverified' | 'demo';
const FILTERS: Record<Filter, string> = { all: 'All', public: 'On website', hidden: 'Hidden', unverified: 'Not verified', demo: 'Demo' };

export default function AdminStudents() {
  const { data, deleteStudent, patchStudent } = useSiteData();
  const run = useRun();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [exam, setExam] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(params.get('new') === '1');
  const [toDelete, setToDelete] = useState<Student | null>(null);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return data.students
      .filter((s) => !n || s.fullName.toLowerCase().includes(n) || s.teacher.toLowerCase().includes(n))
      .filter((s) => !exam || s.examType === exam)
      .filter((s) => filter === 'all' || (filter === 'public' && s.hasConsent) || (filter === 'hidden' && !s.hasConsent) || (filter === 'unverified' && !s.isVerified) || (filter === 'demo' && s.isDemo))
      .sort((a, b) => b.achievementDate.localeCompare(a.achievementDate));
  }, [data.students, q, exam, filter]);

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (s: Student) => { setEditing(s); setFormOpen(true); };
  const closeForm = () => { setFormOpen(false); if (params.get('new')) setParams({}, { replace: true }); };

  const toggleConsent = (s: Student) =>
    run(() => patchStudent(s.id, { hasConsent: !s.hasConsent }), s.hasConsent ? `${s.fullName} is now hidden from the website` : `${s.fullName} is now shown on the website`);
  const toggleVerified = (s: Student) =>
    run(() => patchStudent(s.id, { isVerified: !s.isVerified }), s.isVerified ? 'Verification removed' : 'Result verified');

  return (
    <>
      <PageTitle title="Student results" subtitle={`${data.students.length} records · ${data.students.filter((s) => s.hasConsent).length} on the website`}
        action={<button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" />New result</button>} />

      <div className="card mb-4 flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <label htmlFor="adm-q" className="sr-only">Search</label>
          <input id="adm-q" type="search" className="input py-2.5 pl-10" placeholder="Search by name or teacher…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <label htmlFor="adm-exam" className="sr-only">Exam</label>
        <select id="adm-exam" className="input py-2.5 lg:w-48" value={exam} onChange={(e) => setExam(e.target.value)}>
          <option value="">All exams</option>
          {EXAM_TYPES.map((x) => <option key={x} value={x}>{EXAMS[x].label}</option>)}
        </select>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(FILTERS) as Filter[]).map((k) => (
            <button key={k} className={cn('chip px-3 py-2 text-xs sm:px-2.5 sm:py-1', filter === k && 'chip-active')} onClick={() => setFilter(k)} aria-pressed={filter === k}>{FILTERS[k]}</button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card px-6 py-14 text-center">
          <p className="font-semibold">Nothing found</p>
          <p className="muted mt-1 text-sm">Change the filters or add a new result.</p>
          <button className="btn-primary mt-5" onClick={openNew}><Plus className="h-4 w-4" />New result</button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2">
          {list.map((s) => (
            <li key={s.id} className={cn('card flex flex-col gap-1 p-3 [contain-intrinsic-size:auto_120px] [content-visibility:auto] sm:flex-row sm:items-center sm:gap-3 sm:[contain-intrinsic-size:auto_70px]', !s.hasConsent && 'opacity-70')}>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={s.fullName} photo={s.photo} size={44} rounded="rounded-xl" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate font-semibold">{s.fullName}</span>
                    <VerifiedBadge verified={s.isVerified} compact />
                    {s.isDemo && <DemoBadge />}
                    {!s.hasConsent && <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-500 dark:bg-white/10 dark:text-ink-300">Hidden</span>}
                  </div>
                  <div className="muted truncate text-xs">
                    {EXAMS[s.examType].label} · {s.startingScore !== null && <>{formatScore(s.examType, s.startingScore)} → </>}<strong className="text-ink-800 dark:text-white">{formatScore(s.examType, s.finalScore)}</strong> · {s.achievementDate} · {s.teacher}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 self-end sm:self-auto">
                <button className="btn-ghost h-11 px-2.5 text-xs sm:h-9" onClick={() => toggleVerified(s)} title={s.isVerified ? 'Remove verification' : 'Verify'}>
                  {s.isVerified ? 'Unverify' : 'Verify'}
                </button>
                <button className="btn-ghost h-11 w-11 p-0 sm:h-9 sm:w-9" onClick={() => toggleConsent(s)} aria-label={s.hasConsent ? 'Hide from website' : 'Show on website'} title={s.hasConsent ? 'Hide from website' : 'Show on website'}>
                  {s.hasConsent ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                {s.hasConsent && (
                  <Link to={`/students/${s.slug}`} target="_blank" className="btn-ghost h-11 w-11 p-0 sm:h-9 sm:w-9" aria-label="Open profile" title="Open profile"><ExternalLink className="h-4 w-4" /></Link>
                )}
                <button className="btn-ghost h-11 w-11 p-0 sm:h-9 sm:w-9" onClick={() => openEdit(s)} aria-label="Edit" title="Edit"><Pencil className="h-4 w-4" /></button>
                <button className="btn-ghost h-11 w-11 p-0 sm:h-9 sm:w-9 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-500/10" onClick={() => setToDelete(s)} aria-label="Delete" title="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <StudentForm open={formOpen} initial={editing} onClose={closeForm} />
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} title="Delete result"
        text={<>“{toDelete?.fullName}” will be deleted permanently. To only hide it from the website, click the eye icon instead.</>}
        onConfirm={() => toDelete && run(() => deleteStudent(toDelete.id), 'Record deleted')} />
    </>
  );
}
