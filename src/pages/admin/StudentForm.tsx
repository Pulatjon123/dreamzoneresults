import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Loader2, Save } from 'lucide-react';
import type { ExamType, Student } from '@/types';
import { useSiteData } from '@/data/store';
import { EXAMS, EXAM_TYPES } from '@/lib/exams';
import { slugify, uid } from '@/lib/slug';
import { cn } from '@/lib/utils';
import { Field, ImageInput, Modal, Toggle, useRun, useToast } from './adminUi';
import { loadThanksFor, saveStudentComment, studentComment } from '@/data/thanks';

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const blank = (teacher: string): Student => ({
  id: '',
  slug: '',
  fullName: '',
  photo: null,
  examType: 'IELTS',
  startingScore: 5,
  finalScore: 6.5,
  studyDurationMonths: 6,
  achievementDate: new Date().toISOString().slice(0, 10),
  achievementYear: new Date().getFullYear(),
  teacher,
  story: '',
  videoUrl: null,
  certificateImage: null,
  isVerified: false,
  hasConsent: false,
  isDemo: false,
});

type Errors = Partial<Record<keyof Student, string>>;

function ScoreInput({ exam, value, onChange, id, invalid }: { exam: ExamType; value: number; onChange: (v: number) => void; id: string; invalid?: boolean }) {
  const s = EXAMS[exam];
  if (exam === 'General English')
    return (
      <select id={id} className={cn('input', invalid && 'input-error')} value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {CEFR.map((c, i) => <option key={c} value={i + 1}>{c}</option>)}
      </select>
    );
  return <input id={id} type="number" inputMode="decimal" className={cn('input tabular-nums', invalid && 'input-error')} min={s.min} max={s.max} step={s.step} value={Number.isNaN(value) ? '' : value} onChange={(e) => onChange(e.target.valueAsNumber)} />;
}

export function StudentForm({ open, initial, onClose }: { open: boolean; initial: Student | null; onClose: () => void }) {
  const { data, saveStudent } = useSiteData();
  const toast = useToast();
  const run = useRun();
  const [saving, setSaving] = useState(false);
  const teachers = data.teachers.map((t) => t.name);
  const [f, setF] = useState<Student>(() => initial ?? blank(teachers[0] ?? ''));
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  // The student's own comment, kept in the thanks table: Uzbek original + English version
  const [comment, setComment] = useState({ id: null as string | null, uz: '', en: '', origUz: '', origEn: '' });
  const [commentError, setCommentError] = useState<string | undefined>();

  useEffect(() => {
    if (!open) return;
    setF(initial ?? blank(teachers[0] ?? ''));
    setSlugTouched(!!initial);
    setErrors({});
    setCommentError(undefined);
    setComment({ id: null, uz: '', en: '', origUz: '', origEn: '' });
    if (!initial) return;
    let alive = true;
    loadThanksFor(initial.slug).then((list) => {
      const c = studentComment(list, initial.slug);
      if (alive && c) setComment({ id: c.id, uz: c.textOriginal ?? '', en: c.textEn, origUz: c.textOriginal ?? '', origEn: c.textEn });
    }).catch(() => {});
    return () => { alive = false; };
  }, [open, initial]);

  const set = <K extends keyof Student>(k: K, v: Student[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const scale = EXAMS[f.examType];
  const otherSlugs = useMemo(() => new Set(data.students.filter((s) => s.id !== f.id).map((s) => s.slug)), [data.students, f.id]);

  function changeExam(exam: ExamType) {
    const sc = EXAMS[exam];
    const clamp = (v: number) => Math.min(sc.max, Math.max(sc.min, v));
    setF((x) => ({
      ...x,
      examType: exam,
      startingScore: exam === 'CEFR' ? null : exam === 'General English' ? 2 : exam === 'SAT' ? 1100 : exam === 'Mathematics' ? 60 : clamp(5),
      finalScore: exam === 'CEFR' ? 51 : exam === 'General English' ? 4 : exam === 'SAT' ? 1400 : exam === 'Mathematics' ? 85 : clamp(6.5),
    }));
  }

  function validate(): Errors {
    const e: Errors = {};
    if (f.fullName.trim().length < 3) e.fullName = 'Enter the full name';
    const slug = slugify(f.slug || f.fullName);
    if (!slug) e.slug = 'The page address (slug) can’t be empty';
    else if (otherSlugs.has(slug)) e.slug = 'Another student already uses this address — choose a different one';
    const inRange = (v: number) => Number.isFinite(v) && v >= scale.min && v <= scale.max;
    if (f.startingScore !== null && !inRange(f.startingScore)) e.startingScore = `Must be between ${scale.format(scale.min)} and ${scale.format(scale.max)}`;
    if (!inRange(f.finalScore)) e.finalScore = `Must be between ${scale.format(scale.min)} and ${scale.format(scale.max)}`;
    else if (f.examType === 'IELTS' && (f.finalScore * 2) % 1 !== 0) e.finalScore = 'IELTS scores go in steps of 0.5';
    else if (f.examType === 'CEFR' && !Number.isInteger(f.finalScore)) e.finalScore = 'Enter the overall score from the certificate (0–75)';
    const m = f.studyDurationMonths;
    if (m !== null && (!Number.isInteger(m) || m < 1 || m > 60)) e.studyDurationMonths = '1–60 months, or leave empty if not published';
    if (!f.achievementDate) e.achievementDate = 'Choose a date';
    if (!f.teacher) e.teacher = 'Choose a teacher';
    if (f.videoUrl && !/^https?:\/\//.test(f.videoUrl)) e.videoUrl = 'The link must start with http(s)://';
    return e;
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (saving) return;
    const e = validate();
    setErrors(e);
    const uz = comment.uz.trim(), en = comment.en.trim();
    const cErr = (uz && !en) || (!uz && en) ? 'Write the comment in both Uzbek and English' : comment.id && !uz && !en ? 'A published comment can’t be emptied here' : undefined;
    setCommentError(cErr);
    if (Object.keys(e).length || cErr) {
      toast('error', 'The form has errors — check the highlighted fields');
      return;
    }
    const record: Student = {
      ...f,
      id: f.id || uid('st'),
      fullName: f.fullName.trim(),
      slug: slugify(f.slug || f.fullName),
      story: f.story.trim(),
      videoUrl: f.videoUrl?.trim() || null,
      achievementYear: Number(f.achievementDate.slice(0, 4)),
    };
    setSaving(true);
    const commentChanged = (uz || en) && (uz !== comment.origUz.trim() || en !== comment.origEn.trim() || (comment.id && initial?.slug !== record.slug));
    const ok = await run(async () => {
      await saveStudent(record);
      if (commentChanged) await saveStudentComment({ existingId: comment.id, slug: record.slug, authorName: record.fullName, uz, en });
    }, initial ? 'Student updated' : 'New result added');
    setSaving(false);
    if (ok) onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit result' : 'Add a new result'} wide
      footer={<>
        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" form="student-form" className="btn-primary" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? 'Saving…' : 'Save'}</button>
      </>}>
      <form id="student-form" onSubmit={submit} noValidate className="grid gap-6 md:grid-cols-[200px_1fr]">
        <div className="grid grid-cols-2 content-start gap-4 md:grid-cols-1 md:gap-5">
          <ImageInput label="Photo" value={f.photo} onChange={(v) => set('photo', v)} maxSize={480} hint="If empty, a formal avatar is shown" />
          <ImageInput label="Certificate" value={f.certificateImage} onChange={(v) => set('certificateImage', v)} maxSize={1400} aspect="aspect-[4/3]" hint="Cover passport/TRF numbers before uploading" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="sf-name" error={errors.fullName} className="sm:col-span-2">
            <input id="sf-name" className={cn('input', errors.fullName && 'input-error')} value={f.fullName}
              onChange={(e) => { set('fullName', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)); }} />
          </Field>
          <Field label="Page address" htmlFor="sf-slug" error={errors.slug} hint={`/students/${slugify(f.slug || f.fullName) || '...'}`} className="sm:col-span-2">
            <input id="sf-slug" className={cn('input font-mono sm:text-xs', errors.slug && 'input-error')} value={f.slug}
              onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }} />
          </Field>
          <Field label="Exam type" htmlFor="sf-exam">
            <select id="sf-exam" className="input" value={f.examType} onChange={(e) => changeExam(e.target.value as ExamType)}>
              {EXAM_TYPES.map((x) => <option key={x} value={x}>{EXAMS[x].label}</option>)}
            </select>
          </Field>
          <Field label="Teacher" htmlFor="sf-teacher" error={errors.teacher}>
            <select id="sf-teacher" className={cn('input', errors.teacher && 'input-error')} value={f.teacher} onChange={(e) => set('teacher', e.target.value)}>
              {!teachers.includes(f.teacher) && <option value={f.teacher}>{f.teacher || 'Choose'}</option>}
              {teachers.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Starting score (leave empty if not published)" htmlFor="sf-start" error={errors.startingScore}>
            <ScoreInput id="sf-start" exam={f.examType} value={f.startingScore ?? NaN} onChange={(v) => set('startingScore', Number.isNaN(v) ? null : v)} invalid={!!errors.startingScore} />
          </Field>
          <Field label={f.examType === 'CEFR' ? 'Overall score out of 75 (51+ is B2, 65+ is C1)' : 'Final score'} htmlFor="sf-final" error={errors.finalScore}>
            <ScoreInput id="sf-final" exam={f.examType} value={f.finalScore} onChange={(v) => set('finalScore', v)} invalid={!!errors.finalScore} />
          </Field>
          <Field label="Study time in months (optional)" htmlFor="sf-months" error={errors.studyDurationMonths}>
            <input id="sf-months" type="number" min={1} max={60} className={cn('input', errors.studyDurationMonths && 'input-error')} value={f.studyDurationMonths === null || Number.isNaN(f.studyDurationMonths) ? '' : f.studyDurationMonths} onChange={(e) => set('studyDurationMonths', Number.isNaN(e.target.valueAsNumber) ? null : e.target.valueAsNumber)} />
          </Field>
          <Field label="Result date" htmlFor="sf-date" error={errors.achievementDate}>
            <input id="sf-date" type="date" min="2023-01-01" className={cn('input', errors.achievementDate && 'input-error')} value={f.achievementDate} onChange={(e) => set('achievementDate', e.target.value)} />
          </Field>
          <Field label="Success story" htmlFor="sf-story" className="sm:col-span-2" hint="In the student’s own words, with their consent">
            <textarea id="sf-story" rows={4} className="input resize-y" value={f.story} onChange={(e) => set('story', e.target.value)} />
          </Field>
          <Field label="Student’s comment — Uzbek (optional)" htmlFor="sf-cuz" className="sm:col-span-2" hint="Exactly as the student wrote it, with their consent" error={commentError}>
            <textarea id="sf-cuz" lang="uz" rows={3} className={cn('input resize-y', commentError && 'input-error')} value={comment.uz} onChange={(e) => { setComment((c) => ({ ...c, uz: e.target.value })); setCommentError(undefined); }} />
          </Field>
          <Field label="Student’s comment — English" htmlFor="sf-cen" className="sm:col-span-2" hint="An English translation of the Uzbek text">
            <textarea id="sf-cen" lang="en" rows={3} className={cn('input resize-y', commentError && 'input-error')} value={comment.en} onChange={(e) => { setComment((c) => ({ ...c, en: e.target.value })); setCommentError(undefined); }} />
          </Field>
          <Field label="Video / audio link (optional)" htmlFor="sf-video" error={errors.videoUrl} className="sm:col-span-2" hint="A direct link to an .mp4 file">
            <input id="sf-video" type="url" className={cn('input', errors.videoUrl && 'input-error')} placeholder="https://…" value={f.videoUrl ?? ''} onChange={(e) => set('videoUrl', e.target.value)} />
          </Field>
          <div className="grid gap-2 sm:col-span-2">
            <Toggle label="Consent received" description="Shown on the website and in statistics only when this is on" checked={f.hasConsent} onChange={(v) => set('hasConsent', v)} />
            <Toggle label="Verified" description="The original certificate was checked" checked={f.isVerified} onChange={(v) => set('isVerified', v)} />
            <Toggle label="Demo (sample) record" description="Turn off for a real student" checked={f.isDemo} onChange={(v) => set('isDemo', v)} />
          </div>
        </div>
      </form>
    </Modal>
  );
}
