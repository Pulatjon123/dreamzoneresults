import { useCallback, useMemo, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { Student } from '@/types';
import { useI18n } from '@/i18n';
import { formatScore } from '@/lib/exams';
import { CertificateViewer } from './CertificateViewer';

const ROWS = 3;
const PER_ROW = 10;
const LENS = 180; // lens diameter, px
const ZOOM = 2.6;

/** A 480px copy of each picture in public/certificates; pictures uploaded in the admin panel have none. */
const smallCopy = (src: string) => (/^\/certificates\/[^/]+\.jpg$/.test(src) ? src.replace('/certificates/', '/certificates/small/') : src);

type Lens = { src: string; small: string; x: number; y: number; bgW: number; bgH: number; bgX: number; bgY: number };

/** Highest certificate-backed results first; ties → most recent. */
export function topCertificates(list: Student[], n = ROWS * PER_ROW) {
  return list
    .filter((s) => s.certificateImage && s.hasConsent)
    .sort((a, b) => b.finalScore - a.finalScore || b.achievementDate.localeCompare(a.achievementDate))
    .slice(0, n);
}

/**
 * Three rows of real certificates sliding sideways in a loop (the middle row runs the other way).
 * A row pauses while the pointer is over it, and a round magnifier follows the cursor.
 * On touch screens a tap opens the certificate full screen instead.
 */
export function CertificateMarquee({ students }: { students: Student[] }) {
  const { t } = useI18n();
  const top = useMemo(() => topCertificates(students), [students]);
  const rows = useMemo(
    () => Array.from({ length: ROWS }, (_, r) => top.slice(r * PER_ROW, (r + 1) * PER_ROW)).filter((r) => r.length > 0),
    [top],
  );
  const [lens, setLens] = useState<Lens | null>(null);

  // The open certificate lives in the history entry, so the phone's Back button closes it.
  const navigate = useNavigate();
  const location = useLocation();
  const openId = (location.state as { certificate?: string } | null)?.certificate;
  const opened = openId ? top.find((s) => s.id === openId) : undefined;
  const closeViewer = useCallback(() => navigate(-1), [navigate]);
  const touch = useRef(false);

  const onMove = (e: PointerEvent<HTMLImageElement>) => {
    if (e.pointerType !== 'mouse') return;
    const img = e.currentTarget;
    const r = img.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const bgW = r.width * ZOOM;
    const bgH = r.height * ZOOM;
    setLens({
      src: img.dataset.full!,
      small: img.currentSrc || img.src,
      x: e.clientX,
      y: e.clientY,
      bgW,
      bgH,
      bgX: -(px * ZOOM - LENS / 2),
      bgY: -(py * ZOOM - LENS / 2),
    });
  };

  if (rows.length === 0) return null;

  return (
    <div className="space-y-4" onMouseLeave={() => setLens(null)}>
      {rows.map((row, ri) => {
        // repeat short rows so one half of the track is always wider than the screen
        const half = row.length >= 6 ? row : Array.from({ length: Math.ceil(6 / row.length) }, () => row).flat();
        return (
          <div key={ri} className="group/row relative overflow-hidden motion-reduce:overflow-x-auto">
            <div
              className="flex w-max animate-marquee gap-4 pr-4 group-hover/row:[animation-play-state:paused] motion-reduce:animate-none"
              style={{ animationDuration: `${55 + ri * 8}s`, animationDirection: ri % 2 ? 'reverse' : 'normal' }}
            >
              {[...half, ...half].map((s, i) => (
                <Link
                  key={`${s.id}-${i}`}
                  to={`/students/${s.slug}`}
                  aria-hidden={i >= half.length || undefined}
                  tabIndex={i >= half.length ? -1 : undefined}
                  onPointerDown={(e) => { touch.current = e.pointerType === 'touch'; }}
                  onClick={(e) => {
                    if (!touch.current) return;
                    touch.current = false;
                    e.preventDefault();
                    navigate(location.pathname + location.search, { state: { certificate: s.id } });
                  }}
                  className="group block w-[170px] shrink-0 sm:w-[210px]"
                >
                  <span className="block aspect-[1000/1414] cursor-zoom-in overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-ink-200 transition group-hover:shadow-lift dark:ring-white/10">
                    <img
                      src={smallCopy(s.certificateImage!)}
                      data-full={s.certificateImage!}
                      alt={t('{name}: {score} certificate (personal details blurred)', { name: s.fullName, score: `IELTS ${formatScore(s.examType, s.finalScore)}` })}
                      loading="lazy"
                      draggable={false}
                      onPointerMove={onMove}
                      onPointerLeave={() => setLens(null)}
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="mt-2 flex items-baseline justify-between gap-2 px-1">
                    <span className="truncate text-sm font-semibold text-ink-800 dark:text-ink-100">{s.fullName}</span>
                    <span className="font-display text-base font-extrabold text-brand-600 dark:text-brand-400">
                      {formatScore(s.examType, s.finalScore)}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white dark:from-ink-950 sm:w-20" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white dark:from-ink-950 sm:w-20" />
          </div>
        );
      })}

      {opened && <CertificateViewer student={opened} preview={smallCopy(opened.certificateImage!)} onClose={closeViewer} />}

      {lens &&
        createPortal(
          <div
            aria-hidden
            className="pointer-events-none fixed z-[100] rounded-full border-4 border-white bg-white shadow-2xl ring-1 ring-ink-300"
            style={{
              width: LENS,
              height: LENS,
              left: lens.x - LENS / 2,
              top: lens.y - LENS / 2,
              // The small copy is already on screen, so it fills the lens until the sharp picture arrives.
              backgroundImage: `url("${lens.src}"), url("${lens.small}")`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: `${lens.bgW}px ${lens.bgH}px`,
              backgroundPosition: `${lens.bgX}px ${lens.bgY}px`,
            }}
          />,
          document.body,
        )}
    </div>
  );
}
