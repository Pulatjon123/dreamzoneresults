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
