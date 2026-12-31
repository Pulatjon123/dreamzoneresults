import type { ExamType, Student } from '@/types';
import { EXAMS, normalize } from './exams';
import { round1, teachersOf } from './utils';

/** Every number on the site is derived here from the (public) dataset — nothing is hardcoded. */

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
/** Average over the records that published the value; null when none did. */
const avgKnown = (xs: Array<number | null>) => {
  const k = xs.filter((x): x is number => x !== null);
  return k.length ? round1(avg(k)) : null;
};
const gainOf = (s: Student) => (s.startingScore === null ? null : s.finalScore - s.startingScore);
const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export const byExam = (list: Student[], exam: ExamType) => list.filter((s) => s.examType === exam);

/** One student can have several results (say IELTS and CEFR); spelling marks are ignored when matching names. */
const personKey = (name: string) => name.toLowerCase().replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/).sort().join(' ');

/** Results with the same name that have not been confirmed as one student, so they are not shown together. */
const UNCONFIRMED = new Set(['sevara-ochilova', 'sevara-ochilova-cefr']);

/** The same student's results in the other exam (IELTS or CEFR), matched by name. */
export const otherExamResults = (s: Student, list: Student[]) =>
  UNCONFIRMED.has(s.slug) ? [] : list.filter((x) => x.examType !== s.examType && !UNCONFIRMED.has(x.slug) && personKey(x.fullName) === personKey(s.fullName));

export function headlineStats(list: Student[], now = new Date()) {
  const ielts = byExam(list, 'IELTS');
  const finals = ielts.map((s) => s.finalScore);
  const cefr = byExam(list, 'CEFR').map((s) => s.finalScore);
  return {
    /** number of results */
    total: list.length,
    /** number of different students */
    people: new Set(list.map((s) => personKey(s.fullName))).size,
    verified: list.filter((s) => s.isVerified).length,
    ieltsCount: ielts.length,
    avgIelts: round1(avg(finals)),
    medianIelts: median(finals),
    highestIelts: finals.length ? Math.max(...finals) : 0,
    cefrCount: cefr.length,
    avgCefr: round1(avg(cefr)),
    highestCefr: cefr.length ? Math.max(...cefr) : 0,
    avgIeltsGain: avgKnown(ielts.map(gainOf)),
    /** how many IELTS records have a published starting score */
    ieltsGainCount: ielts.filter((s) => s.startingScore !== null).length,
    avgMonths: avgKnown(list.map((s) => s.studyDurationMonths)),
    monthsCount: list.filter((s) => s.studyDurationMonths !== null).length,
    years: Math.max(1, now.getFullYear() - 2023),
  };
}

export function yearsRange(from = 2023, now = new Date()) {
  const ys: number[] = [];
  for (let y = from; y <= now.getFullYear(); y++) ys.push(y);
  return ys;
}

export function perYear(list: Student[], now = new Date()) {
  return yearsRange(2023, now).map((year) => {
    const inYear = list.filter((s) => s.achievementYear === year);
    const ielts = byExam(inYear, 'IELTS');
    return {
      year: String(year),
      count: inYear.length,
      avgIelts: ielts.length ? round1(avg(ielts.map((s) => s.finalScore))) : null,
      ieltsCount: ielts.length,
    };
  });
}

export function ieltsDistribution(list: Student[]) {
  const bands = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9];
  const ielts = byExam(list, 'IELTS');
  return bands.map((b) => ({ band: b.toFixed(1), count: ielts.filter((s) => s.finalScore === b).length }));
}

/** Students per CEFR overall score, from the lowest to the highest published score. */
export function cefrDistribution(list: Student[]) {
  const scores = byExam(list, 'CEFR').map((s) => Math.round(s.finalScore));
  if (!scores.length) return [];
  const min = Math.min(...scores);
  return Array.from({ length: Math.max(...scores) - min + 1 }, (_, i) => ({
    score: String(min + i),
    count: scores.filter((x) => x === min + i).length,
  }));
}

export function teacherStats(list: Student[]) {
  const names = [...new Set(list.flatMap((s) => teachersOf(s.teacher)))];
  return names
    .map((name) => {
      const mine = list.filter((s) => teachersOf(s.teacher).includes(name));
      const ielts = byExam(mine, 'IELTS');
      return {
        name,
        students: mine.length,
        exams: [...new Set(mine.map((s) => EXAMS[s.examType].label))].join(', '),
        avgIeltsFinal: ielts.length ? round1(avg(ielts.map((s) => s.finalScore))) : null,
        avgIeltsGain: avgKnown(ielts.map(gainOf)),
        /** average improvement as % of the exam's scale — comparable across exams; null when no starting scores are published */
        avgGainPct: (() => {
          const g = avgKnown(mine.map((s) => (s.startingScore === null ? null : (normalize(s.examType, s.finalScore) - normalize(s.examType, s.startingScore)) * 100)));
          return g === null ? null : Math.round(g);
        })(),
        avgMonths: avgKnown(mine.map((s) => s.studyDurationMonths)),
      };
    })
    .sort((a, b) => b.students - a.students);
}

/** Best-first ordering across exams, using position on each exam's scale. */
export const compareByScore = (a: Student, b: Student) =>
  normalize(b.examType, b.finalScore) - normalize(a.examType, a.finalScore);

export function featured(list: Student[], n = 6) {
  return list.filter((s) => s.isVerified).sort(compareByScore).slice(0, n);
}
