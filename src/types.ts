export type ExamType = 'IELTS' | 'CEFR' | 'SAT' | 'Mathematics' | 'General English';

/**
 * One published achievement. Mirrors the future `students` table (see supabase/schema.sql).
 * No contact details are ever stored on this public record.
 */
export interface Student {
  id: string;
  slug: string;
  fullName: string;
  /** Photo URL. Null → a formal silhouette is rendered (lib/avatar.ts). */
  photo: string | null;
  examType: ExamType;
  /** Null when the starting score was never published. */
  startingScore: number | null;
  finalScore: number;
  /** Null when the study time was never published. */
  studyDurationMonths: number | null;
  /** ISO date, YYYY-MM-DD */
  achievementDate: string;
  achievementYear: number;
  teacher: string;
  story: string;
  videoUrl: string | null;
  certificateImage: string | null;
  isVerified: boolean;
  /** Only records with consent are ever shown publicly. */
  hasConsent: boolean;
  /** Fictional sample record — must be labelled as DEMO everywhere it appears. */
  isDemo: boolean;
}

export interface Teacher {
  name: string;
  role: string;
  isDemo: boolean;
}

export interface TimelineYear {
  year: number;
  title: string;
  milestones: string[];
  isDemo: boolean;
}

export type LeadStatus = 'new' | 'done';
export interface Lead {
  id: string;
  kind: 'registration' | 'removal-request';
  fullName: string;
  phone: string;
  course?: string;
  message?: string;
  slug?: string;
  createdAt: string;
  status: LeadStatus;
}
