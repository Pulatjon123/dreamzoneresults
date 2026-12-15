export const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

export function hashString(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

const PALETTES: Array<[string, string]> = [
  ['#0a74d1', '#4bb6fc'],
  ['#0f766e', '#2dd4bf'],
  ['#7c3aed', '#a78bfa'],
  ['#be185d', '#f472b6'],
  ['#b45309', '#fbbf24'],
  ['#1d4ed8', '#22d3ee'],
  ['#15803d', '#86efac'],
];
export const paletteFor = (seed: string) => PALETTES[hashString(seed) % PALETTES.length];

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
