import type { SupabaseClient } from '@supabase/supabase-js';
import type { Lead, Student, Teacher, TimelineYear } from '@/types';
import { DEFAULT_BRAND, type Brand } from '@/config/brand';

/** Supabase adapter: maps snake_case rows ↔ app types and wraps every call with readable errors. */

type Row = Record<string, unknown>;

const fail = (what: string, e: { message: string } | null) => {
  if (e) throw new Error(`${what}: ${e.message}`);
};

export const studentFromRow = (r: Row): Student => ({
  id: String(r.id),
  slug: String(r.slug),
  fullName: String(r.full_name),
  photo: (r.photo as string) || null,
  examType: r.exam_type as Student['examType'],
  startingScore: r.starting_score == null ? null : Number(r.starting_score),
  finalScore: Number(r.final_score),
  studyDurationMonths: r.study_duration_months == null ? null : Number(r.study_duration_months),
  achievementDate: String(r.achievement_date),
  achievementYear: Number(r.achievement_year),
  teacher: String(r.teacher ?? ''),
  story: String(r.story ?? ''),
  videoUrl: (r.video_url as string) || null,
  certificateImage: (r.certificate_image as string) || null,
  isVerified: Boolean(r.is_verified),
  hasConsent: Boolean(r.has_consent),
  isDemo: Boolean(r.is_demo),
});

export const studentToRow = (s: Student) => ({
  id: s.id,
  slug: s.slug,
  full_name: s.fullName,
  photo: s.photo,
  exam_type: s.examType,
  starting_score: s.startingScore,
  final_score: s.finalScore,
  study_duration_months: s.studyDurationMonths,
  achievement_date: s.achievementDate,
  teacher: s.teacher,
  story: s.story,
  video_url: s.videoUrl,
  certificate_image: s.certificateImage,
  is_verified: s.isVerified,
  has_consent: s.hasConsent,
  is_demo: s.isDemo,
});

const leadFromRow = (r: Row): Lead => ({
  id: String(r.id),
  kind: r.kind as Lead['kind'],
  fullName: String(r.full_name),
  phone: String(r.phone),
  course: (r.course as string) || undefined,
  message: (r.message as string) || undefined,
  slug: (r.student_slug as string) || undefined,
  createdAt: String(r.created_at),
  status: r.status as Lead['status'],
});

export interface RemoteSnapshot {
  students: Student[];
  teachers: Teacher[];
  timeline: TimelineYear[];
  brand: Brand;
  leads: Lead[];
  hiddenCount: number;
}

export async function loadAll(sb: SupabaseClient, staff: boolean): Promise<RemoteSnapshot> {
  const [st, te, tl, se, hc, le] = await Promise.all([
    sb.from('students').select('*').order('achievement_date', { ascending: false }),
    sb.from('teachers').select('*').order('created_at'),
    sb.from('timeline_years').select('*').order('year'),
    sb.from('site_settings').select('brand').eq('id', 1).maybeSingle(),
    sb.rpc('hidden_student_count'),
    staff ? sb.from('leads').select('*').order('created_at', { ascending: false }) : Promise.resolve({ data: [], error: null }),
  ]);
  fail('Students', st.error);
  fail('Teachers', te.error);
  fail('Timeline', tl.error);
  fail('Settings', se.error);
  fail('Requests', le.error);
  return {
    students: (st.data ?? []).map(studentFromRow),
    teachers: (te.data ?? []).map((r: Row) => ({ name: String(r.name), role: String(r.role ?? ''), isDemo: Boolean(r.is_demo) })),
    timeline: (tl.data ?? []).map((r: Row) => ({ year: Number(r.year), title: String(r.title ?? ''), milestones: (r.milestones as string[]) ?? [], isDemo: Boolean(r.is_demo) })),
    brand: { ...DEFAULT_BRAND, ...((se.data?.brand as Partial<Brand>) ?? {}) },
    leads: (le.data ?? []).map(leadFromRow),
    hiddenCount: typeof hc.data === 'number' ? hc.data : 0,
  };
}

/** Logins without '@' are stored as <login>@dreamzone.local (Supabase Auth needs an email-shaped id). */
export const LOGIN_DOMAIN = 'dreamzone.local';
export const loginToEmail = (login: string) => (login.includes('@') ? login : `${login}@${LOGIN_DOMAIN}`).toLowerCase();

/** The signed-in user's role: 'owner' (founder), 'admin', or null. Reads only the caller's own staff row (RLS). */
export async function getRole(sb: SupabaseClient): Promise<'owner' | 'admin' | null> {
  const { data, error } = await sb.from('staff').select('is_owner').maybeSingle();
  if (error || !data) return null;
  return data.is_owner ? 'owner' : 'admin';
}

export interface AdminAccount { userId: string; isOwner: boolean; login: string; createdAt: string; lastSignIn: string | null }

/** Calls the owner-only manage-admins Edge Function. */
export async function manageAdmins<T = { ok: true }>(sb: SupabaseClient, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb.functions.invoke('manage-admins', { body });
  if (error) {
    let msg = error.message;
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx) msg = (await ctx.json()).error ?? msg;
    } catch { /* keep generic message */ }
    throw new Error(msg);
  }
  return data as T;
}

/** Uploads a data: URL image to the public "media" bucket and returns its public URL. */
export async function uploadDataUrl(sb: SupabaseClient, dataUrl: string, folder: 'photos' | 'certificates') {
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from('media').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false });
  fail('Image upload', error);
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}

export async function upsertStudent(sb: SupabaseClient, s: Student): Promise<Student> {
  const next = { ...s };
  if (next.photo?.startsWith('data:')) next.photo = await uploadDataUrl(sb, next.photo, 'photos');
  if (next.certificateImage?.startsWith('data:')) next.certificateImage = await uploadDataUrl(sb, next.certificateImage, 'certificates');
  const { data, error } = await sb.from('students').upsert(studentToRow(next)).select().single();
  if (error?.code === '23505') throw new Error('This page address (slug) is taken — choose another');
  fail('Save', error);
  return studentFromRow(data as Row);
}

export async function patchStudent(sb: SupabaseClient, id: string, patch: Partial<Student>) {
  const row = Object.fromEntries(
    Object.entries(studentToRow({ ...({} as Student), ...patch })).filter(([k, v]) => v !== undefined && k !== 'id'),
  );
  const { error } = await sb.from('students').update(row).eq('id', id);
  fail('Update', error);
}

export async function deleteStudent(sb: SupabaseClient, id: string) {
  fail('Delete', (await sb.from('students').delete().eq('id', id)).error);
}

export async function saveTeacher(sb: SupabaseClient, t: Teacher, previousName?: string) {
  const row = { name: t.name, role: t.role, is_demo: t.isDemo };
  if (previousName) {
    fail('Teacher', (await sb.from('teachers').update(row).eq('name', previousName)).error);
    if (previousName !== t.name) fail('Teacher’s students', (await sb.from('students').update({ teacher: t.name }).eq('teacher', previousName)).error);
  } else {
    const { error } = await sb.from('teachers').insert(row);
    if (error?.code === '23505') throw new Error('This teacher already exists');
    fail('Teacher', error);
  }
}

export async function deleteTeacher(sb: SupabaseClient, name: string) {
  fail('Delete teacher', (await sb.from('teachers').delete().eq('name', name)).error);
}

export async function replaceTimeline(sb: SupabaseClient, years: TimelineYear[]) {
  const rows = years.map((t) => ({ year: t.year, title: t.title, milestones: t.milestones, is_demo: t.isDemo }));
  const keep = years.map((t) => t.year);
  if (rows.length) fail('Timeline', (await sb.from('timeline_years').upsert(rows)).error);
  const del = sb.from('timeline_years').delete();
  fail('Timeline', (await (keep.length ? del.not('year', 'in', `(${keep.join(',')})`) : del.gte('year', 0))).error);
}

export async function saveBrand(sb: SupabaseClient, brand: Brand) {
  fail('Settings', (await sb.from('site_settings').upsert({ id: 1, brand, updated_at: new Date().toISOString() })).error);
}

export async function insertLead(sb: SupabaseClient, l: Omit<Lead, 'id' | 'createdAt' | 'status'>) {
  const { error } = await sb.from('leads').insert({
    kind: l.kind,
    full_name: l.fullName,
    phone: l.phone,
    course: l.course ?? null,
    message: l.message ?? null,
    student_slug: l.slug ?? null,
  });
  fail('Could not send the request', error);
}

export async function patchLead(sb: SupabaseClient, id: string, patch: Partial<Lead>) {
  fail('Request', (await sb.from('leads').update({ status: patch.status }).eq('id', id)).error);
}

export async function deleteLead(sb: SupabaseClient, id: string) {
  fail('Request', (await sb.from('leads').delete().eq('id', id)).error);
}

export async function deleteDemoStudents(sb: SupabaseClient, keepTeachers: string[]) {
  fail('Demo', (await sb.from('students').delete().eq('is_demo', true)).error);
  const q = sb.from('teachers').delete().eq('is_demo', true);
  fail('Demo teachers', (await (keepTeachers.length ? q.not('name', 'in', `(${keepTeachers.map((n) => `"${n.replace(/"/g, '')}"`).join(',')})`) : q)).error);
}

/** Replaces all content (students, teachers, timeline, settings) — used by "restore from file". */
export async function replaceContent(sb: SupabaseClient, d: { students: Student[]; teachers: Teacher[]; timeline: TimelineYear[]; brand: Brand }) {
  fail('Clear', (await sb.from('students').delete().neq('id', '')).error);
  fail('Clear', (await sb.from('teachers').delete().neq('name', '')).error);
  if (d.teachers.length) fail('Teachers', (await sb.from('teachers').insert(d.teachers.map((t) => ({ name: t.name, role: t.role, is_demo: t.isDemo })))).error);
  for (const s of d.students) await upsertStudent(sb, s);
  await replaceTimeline(sb, d.timeline);
  await saveBrand(sb, d.brand);
}
