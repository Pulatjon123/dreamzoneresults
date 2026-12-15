import type { Student } from '@/types';

export interface MatchInput {
  current: number;
  target: number;
  months?: number | null;
}

export interface MatchResult {
  student: Student;
  /** 0–100 similarity */
  score: number;
}

/**
 * Finds IELTS students whose journey resembles the visitor's:
 *  - starting score closeness matters most (weight 2)
 *  - final score vs. target (weight 1.5)
 *  - improvement size vs. desired improvement (weight 1)
 *  - optional: study duration closeness (1 point per 6 months difference)
 * Distance is mapped to a 0–100 similarity.
 */
export function matchStudents(list: Student[], input: MatchInput, limit = 6): MatchResult[] {
  const desiredGain = input.target - input.current;
  return list
    .filter((s) => s.examType === 'IELTS')
    .map((s) => {
      // Records without a published starting score are compared on the final score only,
      // with a fixed penalty so complete journeys rank first.
      let d =
        s.startingScore === null
          ? Math.abs(s.finalScore - input.target) * 1.5 + 1
          : Math.abs(s.startingScore - input.current) * 2 +
            Math.abs(s.finalScore - input.target) * 1.5 +
            Math.abs(s.finalScore - s.startingScore - desiredGain) * 1;
      if (input.months && s.studyDurationMonths !== null) d += Math.abs(s.studyDurationMonths - input.months) / 6;
      return { student: s, score: Math.max(0, Math.round(100 - d * 18)) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
