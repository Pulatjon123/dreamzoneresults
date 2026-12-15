import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useStudents } from '@/data/StudentsContext';
import type { Student } from '@/types';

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
  /** ISO date */
  messageDate: string;
  sourceUrl: string | null;
  isDemo: boolean;
}

export interface ThanksWithStudent extends Thanks {
  student: Student;
}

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
  const [rows, setRows] = useState<Thanks[] | null>(null);
  useEffect(() => {
    let alive = true;
    load().then((t) => alive && setRows(t));
    return () => {
      alive = false;
    };
  }, []);
  const thanks = useMemo<ThanksWithStudent[]>(() => {
    const bySlug = new Map(students.map((s) => [s.slug, s]));
    return (rows ?? []).flatMap((t) => {
      const student = bySlug.get(t.studentSlug);
      return student ? [{ ...t, student }] : [];
    });
  }, [rows, students]);
  return { thanks, loading: rows === null };
}

export const LANGUAGE_NAMES: Record<string, string> = { uz: 'Uzbek', ru: 'Russian', en: 'English' };
