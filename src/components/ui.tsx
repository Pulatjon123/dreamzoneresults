import { motion, useInView, animate } from 'framer-motion';
import { BadgeCheck, Clock, FlaskConical, SearchX, AlertTriangle, RotateCw } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AVATAR_BG, AVATAR_SHAPES, avatarKind } from '@/lib/avatar';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

export function Avatar({ name, photo, size = 56, className, rounded = 'rounded-2xl' }: { name: string; photo: string | null; size?: number; className?: string; rounded?: string }) {
  const { t } = useI18n();
  const bg = `av-${useId().replace(/:/g, '')}`;
  const [failed, setFailed] = useState(false);
  if (photo && !failed) {
    return (
      <img
        src={photo}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cn('object-cover', rounded, className)}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={t('{name} — portrait', { name })} className={cn('shrink-0', rounded, className)}>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={AVATAR_BG[0]} />
          <stop offset="1" stopColor={AVATAR_BG[1]} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${bg})`} />
      {AVATAR_SHAPES[avatarKind(name)].map((p) => <path key={p.d} d={p.d} fill={p.fill} />)}
    </svg>
  );
}

export function VerifiedBadge({ verified, compact = false }: { verified: boolean; compact?: boolean }) {
  const { t } = useI18n();
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/15 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20" title={t('Certificate checked by the centre')}>
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
      {!compact && t('Verified')}
      {compact && <span className="sr-only">{t('Verified')}</span>}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-ink-50 px-2 py-0.5 text-xs font-semibold text-ink-500 ring-1 ring-ink-200 dark:bg-white/5 dark:text-ink-400 dark:ring-white/10" title={t('Certificate is still being checked')}>
      <Clock className="h-3.5 w-3.5" aria-hidden />
      {!compact && t('Pending check')}
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-400/15 dark:text-amber-300', className)} title={t('Sample record — not a real student')}>
      <FlaskConical className="h-3 w-3" aria-hidden /> Demo
    </span>
  );
}

export function DemoNotice({ children, className }: { children?: ReactNode; className?: string }) {
  const { t } = useI18n();
  return (
    <div role="note" className={cn('flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200', className)}>
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p>
        <strong className="font-semibold">{t('DEMO DATA — sample records.')}</strong>{' '}
        {children ?? t('The students and results on this page are fictional. This label will be removed once real, verified results are added.')}
      </p>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center = false, action }: { eyebrow?: string; title: ReactNode; subtitle?: ReactNode; center?: boolean; action?: ReactNode }) {
  return (
    <div className={cn('mb-10 flex flex-col gap-4 sm:mb-12', center ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between')}>
      <div className={cn('max-w-2xl', center && 'mx-auto')}>
        {eyebrow && <span className="eyebrow mb-4">{eyebrow}</span>}
        <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
        {subtitle && <p className="muted mt-3 text-base sm:text-lg">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Counter({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, value, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: setDisplay });
    return () => c.stop();
  }, [inView, value]);
  return (
    <span ref={ref} className="tabular-nums">
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-ink-50 text-ink-400 dark:bg-white/5">
        <SearchX className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="muted mt-1 max-w-sm text-sm">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div role="alert" className="card flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-500/10">
        <AlertTriangle className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="text-lg font-bold">{t('Could not load data')}</h3>
      <p className="muted mt-1 text-sm">{message}</p>
      <button className="btn-secondary mt-6" onClick={onRetry}>
        <RotateCw className="h-4 w-4" /> {t('Try again')}
      </button>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card p-5" aria-hidden>
      <div className="flex items-center gap-4">
        <div className="skeleton h-14 w-14 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      </div>
      <div className="skeleton mt-6 h-16 w-full" />
      <div className="skeleton mt-4 h-3 w-1/2" />
    </div>
  );
}
