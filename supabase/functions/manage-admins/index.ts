// Owner-only admin management. Runs on Supabase with the service role (never exposed to the browser).
// Every request must carry the caller's session token; the caller must be the owner in public.staff.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const LOGIN_DOMAIN = 'dreamzone.local';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const toEmail = (login: string) => (login.includes('@') ? login : `${login}@${LOGIN_DOMAIN}`).toLowerCase();
const toLogin = (email?: string | null) => (email ?? '').replace(new RegExp(`@${LOGIN_DOMAIN}$`), '');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return reply(200, { ok: true });
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed' });

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: caller } = token ? await sb.auth.getUser(token) : { data: { user: null } };
  if (!caller.user) return reply(401, { error: 'Please sign in first' });
  const { data: me } = await sb.from('staff').select('is_owner').eq('user_id', caller.user.id).maybeSingle();
  if (!me?.is_owner) return reply(403, { error: 'Only the founder can manage admins' });

  let body: { action?: string; login?: string; password?: string; userId?: string };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: 'Invalid request' });
  }

  if (body.action === 'list') {
    const { data: rows, error } = await sb.from('staff').select('user_id, is_owner, login, created_at').order('created_at');
    if (error) return reply(500, { error: error.message });
    const admins = await Promise.all(
      (rows ?? []).map(async (r) => {
        const { data } = await sb.auth.admin.getUserById(r.user_id);
        return { userId: r.user_id, isOwner: r.is_owner, login: r.login || toLogin(data.user?.email), createdAt: r.created_at, lastSignIn: data.user?.last_sign_in_at ?? null };
      }),
    );
    return reply(200, { admins });
  }

  if (body.action === 'create') {
    const login = (body.login ?? '').trim();
    const password = body.password ?? '';
    if (!/^[A-Za-z0-9._@-]{3,60}$/.test(login)) return reply(400, { error: 'Login must be 3–60 characters: letters, numbers, . _ -' });
    if (password.length < 8) return reply(400, { error: 'Password must be at least 8 characters' });
    const { data, error } = await sb.auth.admin.createUser({ email: toEmail(login), password, email_confirm: true });
    if (error) return reply(400, { error: /already|registered|exists/i.test(error.message) ? 'This login is already taken' : error.message });
    const { error: e2 } = await sb.from('staff').insert({ user_id: data.user.id, is_owner: false, login });
    if (e2) {
      await sb.auth.admin.deleteUser(data.user.id);
      return reply(500, { error: e2.message });
    }
    return reply(200, { ok: true });
  }

  if (body.action === 'remove') {
    if (!body.userId) return reply(400, { error: 'userId is required' });
    if (body.userId === caller.user.id) return reply(400, { error: 'The founder cannot remove themselves' });
    const { data: target } = await sb.from('staff').select('is_owner').eq('user_id', body.userId).maybeSingle();
    if (!target) return reply(404, { error: 'Admin not found' });
    if (target.is_owner) return reply(400, { error: 'The founder cannot be removed' });
    const { error } = await sb.auth.admin.deleteUser(body.userId); // staff row is removed by ON DELETE CASCADE
    if (error) return reply(500, { error: error.message });
    return reply(200, { ok: true });
  }

  return reply(400, { error: 'Unknown action' });
});
