export const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function formatDate(iso: string) {
  const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const round1 = (n: number) => Math.round(n * 10) / 10;

/** A record may list several teachers, separated by commas. */
export const teachersOf = (teacher: string) =>
  teacher.split(',').map((t) => t.trim()).filter(Boolean);
