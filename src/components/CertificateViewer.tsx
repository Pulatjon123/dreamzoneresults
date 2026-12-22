import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { Student } from '@/types';
import { useI18n } from '@/i18n';
import { formatScore } from '@/lib/exams';
import { cn } from '@/lib/utils';

/** Full-screen certificate for touch screens. A tap on the picture zooms in on that spot; drag to move around. */
export function CertificateViewer({ student: s, preview, onClose }: { student: Student; /** Already loaded smaller picture, shown until the sharp one arrives. */ preview: string; onClose: () => void }) {
  const { t } = useI18n();
  const [zoomed, setZoomed] = useState(false);
  const [src, setSrc] = useState(preview);
  const area = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const spot = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    const full = new Image();
    full.onload = () => setSrc(full.src);
    full.src = s.certificateImage!;
    return () => { full.onload = null; };
  }, [s.certificateImage]);

  // Keep the tapped spot in the middle of the screen after zooming in.
  useEffect(() => {
    const el = area.current;
    if (!el || !zoomed) return;
    el.scrollTo(spot.current.x * el.scrollWidth - el.clientWidth / 2, spot.current.y * el.scrollHeight - el.clientHeight / 2);
  }, [zoomed]);

  const score = formatScore(s.examType, s.finalScore);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={s.fullName} className="cover-above before:!bg-ink-950 fixed inset-0 z-[90] flex animate-fade-in flex-col bg-ink-950 text-white">
      <div className="flex items-center gap-3 px-4 pb-3 pt-[max(.75rem,env(safe-area-inset-top))]">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{s.fullName}</p>
          <p className="text-sm font-bold text-brand-400">{s.examType} {score}</p>
        </div>
        <button type="button" onClick={() => setZoomed((z) => !z)} aria-label={t(zoomed ? 'Zoom out' : 'Zoom in')} className="grid h-11 w-11 place-items-center rounded-xl bg-white/10">
          {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
        </button>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={t('Close')} className="grid h-11 w-11 place-items-center rounded-xl bg-white/10">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div ref={area} className="flex min-h-0 flex-1 overflow-auto overscroll-contain">
        <img
          src={src}
          alt={t('{name}: {score} certificate (personal details blurred)', { name: s.fullName, score: `${s.examType} ${score}` })}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            spot.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
            setZoomed((z) => !z);
          }}
          className={cn('m-auto', zoomed ? 'w-[250%] max-w-none' : 'max-h-full max-w-full object-contain')}
        />
      </div>
      <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <Link to={`/students/${s.slug}`} replace className="btn-primary w-full py-3.5 text-base">{t('View details')} <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </div>,
    document.body,
  );
}
