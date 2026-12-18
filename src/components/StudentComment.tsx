import { MessageSquareQuote } from 'lucide-react';
import { DemoBadge } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { Thanks } from '@/data/thanks';

/** A student's (or parent's) own comment, shown in Uzbek and English side by side. */
export function StudentComment({ t, name }: { t: Thanks; name: string }) {
  const uz = t.originalLanguage === 'uz' ? t.textOriginal : null;
  return (
    <article className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <MessageSquareQuote className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden />
          {t.authorRole === 'parent' ? 'A message from their parent' : 'Student’s comment'}
        </h2>
        {t.isDemo && <DemoBadge />}
      </div>
      <div className={uz ? 'mt-5 grid gap-4 md:grid-cols-2' : 'mt-5'}>
        {uz && (
          <figure lang="uz" className="rounded-2xl bg-ink-50 p-5 dark:bg-white/5">
            <figcaption className="text-xs font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400">Oʻzbekcha</figcaption>
            <blockquote className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-800 dark:text-ink-100">“{uz}”</blockquote>
          </figure>
        )}
        <figure lang="en" className="rounded-2xl bg-brand-50/70 p-5 dark:bg-brand-400/10">
          <figcaption className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">English{uz && ' · translated'}</figcaption>
          <blockquote className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-800 dark:text-ink-100">“{t.textEn}”</blockquote>
        </figure>
      </div>
      <p className="muted mt-4 text-xs">
        {t.authorRole === 'parent' ? `Parent of ${name}` : name} · {formatDate(t.messageDate)}
        {t.sourceUrl && <> · <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="hover:underline">original post</a></>}
      </p>
    </article>
  );
}
