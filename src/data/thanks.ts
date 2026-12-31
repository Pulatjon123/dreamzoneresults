import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { uzbekFor } from '@/data/thanksUz';
import { useStudents } from '@/data/StudentsContext';
import type { Student } from '@/types';
import { useI18n, type Lang } from '@/i18n';

/** A student's (or parent's) thank-you message, shown separately from the result itself. */
export interface Thanks {
  id: string;
  studentSlug: string;
  authorName: string;
  authorRole: 'student' | 'parent';
  /** English translation shown on the site */
  textEn: string;
  /** The message as written, when it was translated */
  textOriginal: string | null;
  originalLanguage: string | null;
  /** Uzbek translation, only for messages written in English or partly in English */
  textUz: string | null;
  /** Russian translation, filled in only on the Russian site and only while the original is unchanged */
  textRu: string | null;
  /** ISO date */
  messageDate: string;
  sourceUrl: string | null;
  isDemo: boolean;
}

export interface ThanksWithStudent extends Thanks {
  student: Student;
}

type RussianLookup = (id: string, original: string | null) => string | null;

let cache: Promise<Thanks[]> | null = null;

function load(): Promise<Thanks[]> {
  if (!supabase) return Promise.resolve([]);
  cache ??= Promise.resolve(
    supabase.from('thanks').select('*').order('message_date', { ascending: false }),
  ).then(({ data, error }) => {
    // The table may not exist yet on an older database: show no thanks rather than an error.
    if (error) {
      cache = null;
      return [];
    }
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      studentSlug: String(r.student_slug),
      authorName: String(r.author_name),
      authorRole: r.author_role === 'parent' ? 'parent' : 'student',
      textEn: String(r.text_en),
      textOriginal: (r.text_original as string) || null,
      originalLanguage: (r.original_language as string) || null,
      textUz: uzbekFor(String(r.id), (r.text_original as string) || null),
      textRu: null,
      messageDate: String(r.message_date),
      sourceUrl: (r.source_url as string) || null,
      isDemo: Boolean(r.is_demo),
    }));
  });
  return cache;
}

/** Public thank-you messages, each joined to its (publicly visible) student. */
export function useThanks() {
  const { students } = useStudents();
  const { lang } = useI18n();
  const [rows, setRows] = useState<Thanks[] | null>(null);
  const [russian, setRussian] = useState<RussianLookup | null>(null);
  useEffect(() => {
    let alive = true;
    load().then((t) => alive && setRows(t));
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (lang !== 'ru') return;
    let alive = true;
    // Without the file the original Uzbek is shown, so a failed download is not an error.
    import('./thanksRu').then((m) => alive && setRussian(() => m.russianFor), () => {});
    return () => {
      alive = false;
    };
  }, [lang]);
  const thanks = useMemo<ThanksWithStudent[]>(() => {
    const bySlug = new Map(students.map((s) => [s.slug, s]));
    return (rows ?? []).flatMap((t) => {
      const student = bySlug.get(t.studentSlug);
      return student ? [{ ...t, student, textRu: russian?.(t.id, t.textOriginal) ?? null }] : [];
    });
  }, [rows, students, russian]);
  return { thanks, loading: rows === null };
}

/** The message in the visitor's language: as written when that is Uzbek, otherwise translated. */
export function thanksText(t: Thanks, lang: Lang) {
  if (lang === 'en') return t.textEn;
  return (lang === 'ru' ? t.textRu : null) ?? t.textUz ?? t.textOriginal ?? t.textEn;
}

export const LANGUAGE_NAMES: Record<string, string> = { uz: 'Uzbek', ru: 'Russian', en: 'English' };

/** Forget the cached messages so the next page that needs them fetches fresh rows. */
export function invalidateThanks() {
  cache = null;
}

/** The student's own message (not a parent's), if there is one. */
export function studentComment(list: Thanks[], slug: string) {
  return list.find((t) => t.studentSlug === slug && t.authorRole === 'student') ?? null;
}

/** Every message for one slug, straight from the database (used by the admin form). */
export async function loadThanksFor(slug: string): Promise<Thanks[]> {
  invalidateThanks();
  return (await load()).filter((t) => t.studentSlug === slug);
}

/**
 * Create or update a student's own comment, written in Uzbek with an English version.
 * Staff only (enforced by row-level security).
 */
export async function saveStudentComment(opts: { existingId: string | null; slug: string; authorName: string; uz: string; en: string }) {
  if (!supabase) throw new Error('The database is not connected');
  const row = { student_slug: opts.slug, author_name: opts.authorName, text_original: opts.uz, text_en: opts.en, original_language: 'uz' };
  const { error } = opts.existingId
    ? await supabase.from('thanks').update(row).eq('id', opts.existingId)
    : await supabase.from('thanks').insert({ ...row, author_role: 'student', message_date: new Date().toISOString().slice(0, 10), is_demo: false });
  if (error) throw new Error(error.message);
  invalidateThanks();
}
