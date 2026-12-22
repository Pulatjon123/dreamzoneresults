import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Eye, EyeOff, ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { compressImage } from '@/lib/images';
import { cn } from '@/lib/utils';

/* ---------- Toasts ---------- */
type Toast = { id: number; kind: 'ok' | 'error'; text: string };
const ToastCtx = createContext<(kind: Toast['kind'], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-[80] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              className={cn('flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lift', t.kind === 'ok' ? 'bg-ink-900 dark:bg-ink-800' : 'bg-rose-600')}>
              {t.kind === 'ok' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/** Runs an async store action: shows a success toast, or the error message if it fails. Resolves to true on success. */
export function useRun() {
  const toast = useToast();
  return useCallback(
    async (fn: () => Promise<unknown>, ok?: string) => {
      try {
        await fn();
        if (ok) toast('ok', ok);
        return true;
      } catch (e) {
        toast('error', e instanceof Error ? e.message : 'Something went wrong');
        return false;
      }
    },
    [toast],
  );
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => ref.current?.querySelector<HTMLElement>(matchMedia('(pointer: coarse)').matches ? 'button' : 'input,select,textarea,button')?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink-950/60 backdrop-blur-sm sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}
            className={cn('flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-lift dark:bg-ink-900 sm:rounded-2xl', wide ? 'sm:max-w-3xl' : 'sm:max-w-md')}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.22 }}>
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 dark:border-white/5">
              <h2 className="text-lg font-bold">{title}</h2>
              <button type="button" className="btn-ghost h-11 w-11 p-0 sm:h-9 sm:w-9" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
            {footer && <div className="flex justify-end gap-2 border-t border-ink-100 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 dark:border-white/5 [&>button]:flex-1 sm:[&>button]:flex-none">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({ open, title, text, confirmLabel = 'Delete', onConfirm, onClose }: { open: boolean; title: string; text: ReactNode; confirmLabel?: string; onConfirm: () => unknown; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<>
        <button className="btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn bg-rose-600 text-white hover:bg-rose-700" disabled={busy}
          onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); onClose(); } }}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}{confirmLabel}
        </button>
      </>}>
      <p className="text-sm text-ink-600 dark:text-ink-300">{text}</p>
    </Modal>
  );
}

/* ---------- Form bits ---------- */
/** Password field with an eye button that shows/hides what was typed. */
export function PasswordInput({ id, value, onChange, autoComplete }: { id: string; value: string; onChange: (v: string) => void; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? 'text' : 'password'} className="input pr-11" autoComplete={autoComplete} autoCapitalize="none" spellCheck={false}
        value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-ink-400 transition hover:text-ink-700 dark:hover:text-white">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function Field({ label, error, hint, children, htmlFor, className }: { label: string; error?: string; hint?: string; children: ReactNode; htmlFor?: string; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {error ? <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p> : hint ? <p className="muted mt-1 text-xs">{hint}</p> : null}
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-ink-100 p-3 transition hover:bg-ink-50/60 dark:border-white/10 dark:hover:bg-white/[0.03]">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="muted block text-xs">{description}</span>}
      </span>
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="block h-6 w-11 rounded-full bg-ink-200 transition peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 dark:bg-white/15" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function ImageInput({ value, onChange, maxSize, label, aspect = 'aspect-square', hint }: { value: string | null; onChange: (v: string | null) => void; maxSize: number; label: string; aspect?: string; hint?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await compressImage(file, maxSize));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }
  return (
    <div>
      <span className="label">{label}</span>
      <div
        className={cn('relative grid place-items-center overflow-hidden rounded-xl border-2 border-dashed border-ink-200 bg-ink-50/60 text-center dark:border-white/10 dark:bg-white/[0.03]', aspect)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
      >
        {value ? (
          <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="muted p-3 text-xs">
            {busy ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : <ImagePlus className="mx-auto mb-1 h-6 w-6" />}
            <span className="hidden sm:inline">Drop an image here</span>
          </div>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <button type="button" className="btn-secondary flex-1 px-3 py-2 text-xs" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? 'Uploading…' : value ? 'Replace' : 'Upload'}
        </button>
        {value && <button type="button" className="btn-ghost px-3 py-2 text-xs text-rose-600" onClick={() => onChange(null)}>Remove</button>}
      </div>
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label={label} onChange={(e) => pick(e.target.files?.[0])} />
      {error ? <p className="mt-1 text-xs font-medium text-rose-600">{error}</p> : hint && <p className="muted mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {subtitle && <p className="muted mt-1 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
