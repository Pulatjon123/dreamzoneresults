export const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

export const round1 = (n: number) => Math.round(n * 10) / 10;

/** A record may list several teachers, separated by commas. */
export const teachersOf = (teacher: string) =>
  teacher.split(',').map((t) => t.trim()).filter(Boolean);
