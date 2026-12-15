import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, LogIn } from 'lucide-react';
import { useSiteData } from '@/data/store';
import { LogoMark } from '@/components/LogoMark';
import { PasswordInput } from './adminUi';

/** Staff sign-in (Supabase Auth). Accounts are created by the owner — there is no public sign-up. */
export function AdminLogin() {
  const { signIn, data } = useSiteData();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!login.trim() || !password) return setError('Enter your login and password');
    setBusy(true);
    setError('');
    try {
      await signIn(login.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ink-50/60 px-4 dark:bg-ink-950">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark size={56} />
          <h1 className="mt-4 text-2xl font-extrabold">{data.brand.name} — Admin</h1>
          <p className="muted mt-1 text-sm">Staff only</p>
        </div>
        <form onSubmit={submit} noValidate className="card grid gap-4 p-6">
          <div>
            <label htmlFor="adm-login" className="label">Login</label>
            <input id="adm-login" type="text" autoCapitalize="none" autoComplete="username" className="input" value={login} onChange={(e) => setLogin(e.target.value)} />
          </div>
          <div>
            <label htmlFor="adm-pass" className="label">Password</label>
            <PasswordInput id="adm-pass" autoComplete="current-password" value={password} onChange={setPassword} />
          </div>
          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}Sign in
          </button>
        </form>
        <Link to="/" className="btn-ghost mx-auto mt-4 flex w-fit text-sm"><ArrowLeft className="h-4 w-4" />Back to website</Link>
      </div>
    </div>
  );
}
