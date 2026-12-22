import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Loader2, Share2, X, AlertTriangle } from 'lucide-react';
import type { Student } from '@/types';
import { renderStoryCard } from '@/lib/storyCard';
import { useI18n } from '@/i18n';
import { useBrand } from '@/data/store';

export function StoryCardModal({ student, open, onClose }: { student: Student; open: boolean; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const brand = useBrand();
  const i18n = useI18n();
  const { t } = i18n;

  useEffect(() => {
    if (!open) return;
    let revoked: string | null = null;
    setError(null);
    setUrl(null);
    renderStoryCard(student, brand, i18n)
      .then((b) => {
        revoked = URL.createObjectURL(b);
        setBlob(b);
        setUrl(revoked);
      })
      .catch(() => setError(t('Could not create the image')));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [open, student, onClose, brand, i18n, t]);

  const filename = `${student.slug}-result-story.png`;
  const canShare = typeof navigator !== 'undefined' && 'canShare' in navigator;

  async function share() {
    if (!blob) return;
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: student.fullName }); } catch { /* user cancelled */ }
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="story-title" className="card relative flex max-h-full w-full max-w-md flex-col overflow-hidden p-5"
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 id="story-title" className="text-lg font-bold">{t('Story card')}</h2>
                <p className="muted text-xs">{t('1080 × 1920 · for Instagram / Telegram stories')}</p>
              </div>
              <button ref={closeRef} className="btn-ghost h-10 w-10 p-0" onClick={onClose} aria-label={t('Close')}><X className="h-5 w-5" /></button>
            </div>
            <div className="mx-auto aspect-[9/16] min-h-0 w-full max-w-[260px] overflow-hidden rounded-2xl bg-ink-100 dark:bg-white/5 sm:max-w-[300px]">
              {url && <img src={url} alt={t('Story card for {name}’s result', { name: student.fullName })} className="h-full w-full object-contain" />}
              {!url && !error && <div className="grid h-full place-items-center"><Loader2 className="h-6 w-6 animate-spin text-brand-600" /></div>}
              {error && <div className="grid h-full place-items-center p-6 text-center text-sm text-rose-600"><AlertTriangle className="mb-2 h-6 w-6" />{error}</div>}
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <a className={`btn-primary ${!url ? 'pointer-events-none opacity-60' : ''}`} href={url ?? undefined} download={filename} aria-disabled={!url}>
                <Download className="h-4 w-4" /> {t('Download')}
              </a>
              {canShare ? (
                <button className="btn-secondary" onClick={share} disabled={!blob}><Share2 className="h-4 w-4" /> {t('Share')}</button>
              ) : (
                <button className="btn-secondary" onClick={onClose}>{t('Close')}</button>
              )}
            </div>
            {student.isDemo && <p className="mt-3 text-center text-xs text-amber-700 dark:text-amber-300">{t('Demo record — the card carries a “DEMO” label.')}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
