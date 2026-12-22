import type { MouseEvent, ReactNode } from 'react';
import { ADMIN_TELEGRAM, bookingChatUrl, bookingMessage } from '@/config/brand';
import { useI18n, type Lang } from '@/i18n';
import { cn } from '@/lib/utils';

const adminUsername = ADMIN_TELEGRAM.replace(/^https?:\/\/t\.me\//, '');
/** Opens the chat straight in the Telegram app, with the message typed in. */
const appLink = (lang: Lang) => `tg://resolve?domain=${adminUsername}&text=${encodeURIComponent(bookingMessage(lang))}`;
/** Telegram Web, for computers without the Telegram app. */
const webLink = (lang: Lang) => `https://web.telegram.org/a/#?tgaddr=${encodeURIComponent(appLink(lang))}`;
const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

/**
 * "Book a free lesson": one click takes the student to the administrator's Telegram chat with the request
 * already typed in (see bookingMessage).
 * - Phones: the t.me link opens the Telegram app directly.
 * - Computers: opens the Telegram app; if it isn't installed, Telegram Web opens instead.
 */
export function BookLessonButton({ className, children }: { className?: string; children?: ReactNode }) {
  const { t, lang } = useI18n();
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (isPhone() || e.ctrlKey || e.metaKey || e.shiftKey) return; // phones: let the t.me link open the app
    e.preventDefault();
    let appOpened = false;
    const mark = () => { appOpened = true; };
    window.addEventListener('blur', mark, { once: true });
    document.addEventListener('visibilitychange', mark, { once: true });
    window.location.href = appLink(lang);
    window.setTimeout(() => {
      window.removeEventListener('blur', mark);
      document.removeEventListener('visibilitychange', mark);
      if (!appOpened) window.location.assign(webLink(lang)); // no Telegram app on this computer
    }, 1500);
  }
  return (
    <a href={bookingChatUrl(lang)} target="_blank" rel="noopener noreferrer" onClick={onClick} className={cn('btn-primary', className)}>
      {children ?? t('Book a free lesson')}
    </a>
  );
}

/** Card version used where the booking form used to be. */
export function BookLessonCard({ title, text, className }: { title?: string; text?: string; className?: string }) {
  const { t } = useI18n();
  return (
    <div className={className}>
      <h2 className="text-xl font-bold">{title ?? t('Book a free lesson')}</h2>
      <p className="muted mt-1 text-sm">
        {text ?? t('One click opens a chat with our administrator on Telegram, with your request already written.')}
      </p>
      <BookLessonButton className="mt-6 w-full py-3.5 text-base" />
      <p className="muted mt-3 text-center text-xs">{t('Opens Telegram')} · @{adminUsername}</p>
    </div>
  );
}
