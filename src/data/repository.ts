/**
 * Data-access boundary for production.
 *
 * In the prototype, all data lives in the browser-local store (src/data/store.tsx), edited through
 * the admin panel at /admin. To go live, implement these functions against a real database
 * (e.g. Supabase, schema in supabase/schema.sql) and call them from the store's load/save points.
 * All writes must be authorised server-side (auth + row-level security); the frontend is never a
 * security boundary.
 */
import type { Lead, Student } from '@/types';

export interface StudentRepository {
  listPublic(): Promise<Student[]>;
  getPublicBySlug(slug: string): Promise<Student | null>;
}

export interface AdminRepository {
  listAll(): Promise<Student[]>;
  upsertStudent(s: Student): Promise<void>;
  deleteStudent(id: string): Promise<void>;
  uploadImage(file: File, folder: 'photos' | 'certificates'): Promise<string>;
  listLeads(): Promise<Lead[]>;
}
