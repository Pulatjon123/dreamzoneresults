import type { LeadForm } from './validation';

export type LeadKind = 'registration' | 'removal-request';

/**
 * Lead submission boundary. In the prototype it only simulates a request; the form then saves the lead
 * to the browser-local admin store (visible in /admin → Requests).
 * In production, POST to a server endpoint (e.g. a Supabase Edge Function or Telegram bot webhook)
 * that validates again, rate-limits and stores the lead. Never put bot tokens or DB keys in the frontend.
 */
export async function submitLead(kind: LeadKind, data: LeadForm & { message?: string; slug?: string }) {
  await new Promise((r) => setTimeout(r, 900));
  // Simulated failure path so the error state can be demonstrated: name "error" triggers it.
  if (data.fullName.trim().toLowerCase() === 'error') throw new Error('The server did not respond. Please try again in a moment.');
  if (import.meta.env.DEV) console.info('[demo] lead would be submitted:', kind, { ...data, phone: '•••' });
  return { ok: true as const };
}
