export interface LeadForm {
  fullName: string;
  phone: string;
  course?: string;
}
export type LeadErrors = Partial<Record<keyof LeadForm, string>>;

/** Keeps "+998" and formats as +998 XX XXX XX XX while typing. */
export function formatUzPhone(raw: string) {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('998')) d = d.slice(3);
  d = d.slice(0, 9);
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return '+998' + (parts.length ? ' ' + parts.join(' ') : '');
}

export const isValidUzPhone = (v: string) => /^\+998 \d{2} \d{3} \d{2} \d{2}$/.test(v.trim());

export function validateLead(f: LeadForm, requireCourse = false): LeadErrors {
  const e: LeadErrors = {};
  const name = f.fullName.trim();
  if (!name) e.fullName = 'Enter your name';
  else if (name.length < 3) e.fullName = 'Name is too short';
  else if (!/^[\p{L}\s'‘’ʼ`-]+$/u.test(name)) e.fullName = 'Use letters only';
  if (!f.phone || f.phone.trim() === '+998') e.phone = 'Enter your phone number';
  else if (!isValidUzPhone(f.phone)) e.phone = 'Format: +998 90 123 45 67';
  if (requireCourse && !f.course) e.course = 'Choose a course';
  return e;
}
