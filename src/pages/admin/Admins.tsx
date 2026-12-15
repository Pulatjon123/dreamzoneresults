import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Crown, Loader2, Plus, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { manageAdmins, type AdminAccount } from '@/data/remote';
import { useSiteData } from '@/data/store';
import { formatDate } from '@/lib/utils';
import { ConfirmDialog, Field, Modal, PageTitle, PasswordInput, useRun } from './adminUi';

/** Owner-only: add and remove admin accounts. The server function re-checks that the caller is the owner. */
export default function AdminAccounts() {
  const { isOwner } = useSiteData();
  const run = useRun();
  const [admins, setAdmins] = useState<AdminAccount[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ login?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<AdminAccount | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    try {
      const r = await manageAdmins<{ admins: AdminAccount[] }>(supabase, { action: 'list' });
      setAdmins(r.admins);
      setLoadError('');
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Could not load admins');
    }
  }, []);

  useEffect(() => {
    if (isOwner) load();
  }, [isOwner, load]);

  if (!isOwner)
    return (
      <div className="card p-8 text-center">
        <ShieldCheck className="mx-auto h-8 w-8 text-ink-400" />
        <p className="mt-3 font-semibold">This section is for the founder only</p>
      </div>
    );

  async function submit(e: FormEvent) {
    e.preventDefault();
    const l = login.trim();
    const next: typeof errors = {};
    if (!/^[A-Za-z0-9._@-]{3,60}$/.test(l)) next.login = 'At least 3 characters: letters, numbers, dot, _ or -';
    if (password.length < 8) next.password = 'Password must be at least 8 characters';
    setErrors(next);
    if (Object.keys(next).length || !supabase) return;
    setBusy(true);
    const ok = await run(() => manageAdmins(supabase!, { action: 'create', login: l, password }), `${l} was added as an admin`);
    setBusy(false);
    if (ok) {
      setOpen(false);
      load();
    }
  }

  const openForm = () => {
    setLogin('');
    setPassword('');
    setErrors({});
    setOpen(true);
  };

  return (
    <div>
      <PageTitle title="Admins" subtitle="Only you (the founder) can add or remove admins. Admins manage results, teachers and requests, but cannot add new admins."
        action={<button className="btn-primary" onClick={openForm}><Plus className="h-4 w-4" />Add admin</button>} />

      {loadError && (
        <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200">
          <p className="flex-1">{loadError}</p>
          <button className="btn-secondary px-3 py-1.5 text-xs" onClick={load}>Try again</button>
        </div>
      )}

      {!admins && !loadError ? (
        <div className="card grid place-items-center p-10"><Loader2 className="h-6 w-6 animate-spin text-brand-600" /></div>
      ) : (
        <ul className="card divide-y divide-ink-100 dark:divide-white/5">
          {(admins ?? []).map((a) => (
            <li key={a.userId} className="flex items-center gap-3 px-4 py-3.5">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${a.isOwner ? 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300' : 'bg-brand-100 text-brand-700 dark:bg-brand-400/15 dark:text-brand-300'}`}>
                {a.isOwner ? <Crown className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{a.login}</p>
                <p className="muted text-xs">
                  {a.isOwner ? 'Founder' : 'Admin'} · {a.lastSignIn ? `last sign-in ${formatDate(a.lastSignIn)}` : 'never signed in'}
                </p>
              </div>
              {!a.isOwner && (
                <button className="btn-ghost px-2.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10" title="Remove admin" onClick={() => setToDelete(a)}>
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New admin"
        footer={<>
          <button className="btn-secondary" onClick={() => setOpen(false)} disabled={busy}>Cancel</button>
          <button type="submit" form="admin-form" className="btn-primary" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}Add
          </button>
        </>}>
        <form id="admin-form" onSubmit={submit} noValidate className="grid gap-4">
          <Field label="Login" htmlFor="af-login" error={errors.login} hint="The admin signs in with this login">
            <input id="af-login" className="input" autoCapitalize="none" autoComplete="off" value={login} onChange={(e) => setLogin(e.target.value)} />
          </Field>
          <Field label="Password" htmlFor="af-pass" error={errors.password} hint="At least 8 characters. Give it to the admin in person.">
            <PasswordInput id="af-pass" autoComplete="new-password" value={password} onChange={setPassword} />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} title="Remove admin"
        text={<>“{toDelete?.login}” will no longer be able to sign in. Their account will be deleted permanently.</>}
        onConfirm={async () => {
          if (!toDelete || !supabase) return;
          if (await run(() => manageAdmins(supabase!, { action: 'remove', userId: toDelete.userId }), 'Admin removed')) load();
        }} />
    </div>
  );
}
