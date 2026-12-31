import { useMemo } from 'react';
import type { Student } from '@/types';
import { useSiteData } from './store';

/**
 * Public view of the student data: only records with consent, so nothing without consent can reach
 * a page, chart or count (in Supabase mode the database enforces this too).
 */
export function useStudents() {
  const { data, status, error, reload, hiddenCount } = useSiteData();
  const students = useMemo<Student[]>(() => data.students.filter((s) => s.hasConsent), [data.students]);
  return { students, totalRecords: students.length + hiddenCount, status, error, reload };
}

/**
 * The same without CEFR. CEFR results are shown only in the Results section (and on their own pages),
 * so the home page uses this list. The statistics and the yearly totals on the timeline count every exam.
 */
export function useMainStudents() {
  const all = useStudents();
  const students = useMemo(() => all.students.filter((s) => s.examType !== 'CEFR'), [all.students]);
  return { ...all, students };
}
