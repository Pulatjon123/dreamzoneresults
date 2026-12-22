import type { ExamType } from '@/types';

interface ExamScale {
  label: string;
  short: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
}

/** Level on Uzbekistan's Multilevel certificate for an overall score out of 75. */
export const cefrLevel = (v: number) => (v >= 65 ? 'C1' : v >= 51 ? 'B2' : v >= 38 ? 'B1' : 'A2');

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** Score scale per exam. General English uses CEFR levels stored as 1–6. */
export const EXAMS: Record<ExamType, ExamScale> = {
  IELTS: { label: 'IELTS', short: 'IELTS', min: 0, max: 9, step: 0.5, format: (v) => v.toFixed(1) },
  // English CEFR (Multilevel) exam: the overall score is stored, its level is shown.
  CEFR: { label: 'CEFR (Multilevel)', short: 'CEFR', min: 0, max: 75, step: 1, format: cefrLevel },
  SAT: { label: 'SAT', short: 'SAT', min: 400, max: 1600, step: 10, format: (v) => String(Math.round(v)) },
  Mathematics: { label: 'Mathematics', short: 'Math', min: 0, max: 100, step: 1, format: (v) => `${Math.round(v)}` },
  'General English': {
    label: 'General English',
    short: 'Gen. English',
    min: 1,
    max: 6,
    step: 1,
    format: (v) => CEFR[Math.round(v) - 1] ?? String(v),
  },
};

export const EXAM_TYPES = Object.keys(EXAMS) as ExamType[];

export const formatScore = (exam: ExamType, v: number) => EXAMS[exam].format(v);

/** The score with its points where the main label is only a level: "B2 · 56/75". */
export const formatScoreFull = (exam: ExamType, v: number) => (exam === 'CEFR' ? `${cefrLevel(v)} · ${v}/75` : formatScore(exam, v));

/** 0–1 position of a score on its exam's scale — used to compare across exams. */
export const normalize = (exam: ExamType, v: number) => {
  const { min, max } = EXAMS[exam];
  return (v - min) / (max - min);
};

export const scoreUnit = (exam: ExamType) =>
  exam === 'Mathematics' ? 'points / 100' : exam === 'CEFR' ? 'points / 75' : exam === 'General English' ? 'CEFR' : exam === 'SAT' ? 'points / 1600' : 'band';
