import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { COURSES } from '@/config/brand';
import type { LeadKind } from '@/lib/leads';
import { useSiteData } from '@/data/store';
import { formatUzPhone, validateLead, type LeadErrors } from '@/lib/validation';
import { cn } from '@/lib/utils';

interface Props {
  kind?: LeadKind;
  withCourse?: boolean;
  defaultCourse?: string;
  withMessage?: boolean;
  messageLabel?: string;
  submitLabel?: string;
  slug?: string;
  compact?: boolean;
}

export function LeadForm({ kind = 'registration', withCourse = false, defaultCourse = '', withMessage = false, messageLabel = 'Comment', submitLabel = 'Book a free lesson', slug, compact }: Props) {
  const id = useId();
  const { addLead, mode } = useSiteData();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+998');
  const [course, setCourse] = useState(defaultCourse);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<LeadErrors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validateLead({ fullName, phone, course }, withCourse);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`${id}-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setState('sending');
    try {
      await addLead({ kind, fullName: fullName.trim(), phone, course: course || undefined, message: message.trim() || undefined, slug });
      setState('success');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong');
      setState('error');
    }
  }

  if (state === 'success') {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} role="status" className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-10 text-center dark:border-emerald-400/20 dark:bg-emerald-400/10">
        <CheckCircle2 className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
        <h3 className="mt-4 text-xl font-bold">Request received!</h3>
        <p className="muted mt-1 max-w-sm text-sm">
          {kind === 'removal-request' ? 'We will review your request and contact you within 3 working days.' : 'Our administrator will contact you shortly.'}
        </p>
        <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">{mode === 'local' ? 'Prototype: the request was saved only to the admin panel in this browser.' : null}</p>
        <button className="btn-secondary mt-6" onClick={() => { setState('idle'); setFullName(''); setPhone('+998'); setMessage(''); }}>
          Send another
        </button>
      </motion.div>
    );
  }

  const field = (name: keyof LeadErrors) => ({
    id: `${id}-${name}`,
    'aria-invalid': !!errors[name] || undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-err` : undefined,
  });
  const ErrorText = ({ name }: { name: keyof LeadErrors }) => (
    <AnimatePresence>
      {errors[name] && (
        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} id={`${id}-${name}-err`} className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          {errors[name]}
        </motion.p>
      )}
    </AnimatePresence>
  );

  return (
    <form onSubmit={onSubmit} noValidate className={cn('grid gap-4', !compact && 'sm:gap-5')}>
      <div>
        <label htmlFor={`${id}-fullName`} className="label">Full name</label>
        <input {...field('fullName')} className={cn('input', errors.fullName && 'input-error')} placeholder="e.g. Aziz Rahimov" autoComplete="name" value={fullName}
          onChange={(e) => { setFullName(e.target.value); if (errors.fullName) setErrors((x) => ({ ...x, fullName: undefined })); }} />
        <ErrorText name="fullName" />
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className="label">Phone number</label>
        <input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel" className={cn('input tabular-nums', errors.phone && 'input-error')} placeholder="+998 90 123 45 67" value={phone}
          onChange={(e) => { setPhone(formatUzPhone(e.target.value)); if (errors.phone) setErrors((x) => ({ ...x, phone: undefined })); }} />
        <ErrorText name="phone" />
      </div>
      {withCourse && (
        <div>
          <label htmlFor={`${id}-course`} className="label">Which course?</label>
          <select {...field('course')} className={cn('input', errors.course && 'input-error')} value={course}
            onChange={(e) => { setCourse(e.target.value); setErrors((x) => ({ ...x, course: undefined })); }}>
            <option value="">Choose a course</option>
            {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <ErrorText name="course" />
        </div>
      )}
      {withMessage && (
        <div>
          <label htmlFor={`${id}-msg`} className="label">{messageLabel}</label>
          <textarea id={`${id}-msg`} rows={3} className="input resize-none" value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
      )}
      {state === 'error' && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {serverError}
        </div>
      )}
      <button type="submit" className="btn-primary w-full py-3.5" disabled={state === 'sending'}>
        {state === 'sending' ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <><Send className="h-4 w-4" /> {submitLabel}</>}
      </button>
      <p className="muted text-center text-xs">Your details are used only to contact you.</p>
    </form>
  );
}
