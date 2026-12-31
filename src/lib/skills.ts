import type { Student } from '@/types';

export const SKILLS = ['Listening', 'Reading', 'Writing', 'Speaking'] as const;
export type Skill = (typeof SKILLS)[number];

/**
 * The score for each skill, read from the first sentence of the story, for example
 * "IELTS band 7.0 (Listening 8.0, Reading 7.0, Writing 6.5, Speaking 6.5)." Null for a skill that was never published.
 */
export function skillScores(s: Student): Record<Skill, number | null> {
  const read = (skill: Skill) => {
    const m = s.story.match(new RegExp(`\\b${skill} (\\d+(?:\\.\\d)?)\\b`));
    return m ? Number(m[1]) : null;
  };
  return { Listening: read('Listening'), Reading: read('Reading'), Writing: read('Writing'), Speaking: read('Speaking') };
}

export const hasSkillScores = (s: Student) => Object.values(skillScores(s)).some((v) => v !== null);
