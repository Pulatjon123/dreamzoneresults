import { MessageSquareQuote } from 'lucide-react';
import { DemoBadge } from '@/components/ui';
import { formatDate, useI18n } from '@/i18n';
import type { Thanks } from '@/data/thanks';

/** A student's (or parent's) own comment, shown in Uzbek beside English, or beside Russian on the Russian site. */
export function StudentComment({ t, name }: { t: Thanks; name: string }) {
  const { t: tr, lang } = useI18n();
  const ru = lang === 'ru' ? t.textRu : null;
  const uz = t.textUz ?? (t.originalLanguage === 'uz' ? t.textOriginal : null);
  return (
    <article className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <MessageSquareQuote className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden />
          {tr(t.authorRole === 'parent' ? 'A message from their parent' : 'Student’s comment')}
        </h2>
        {t.isDemo && <DemoBadge />}
      </div>
      <div className={uz ? 'mt-5 grid gap-4 md:grid-cols-2' : 'mt-5'}>
        {uz && (
          <figure lang="uz" className="rounded-2xl bg-ink-50 p-5 dark:bg-white/5">
            <figcaption className="text-xs font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400">Oʻzbekcha{t.textUz && ' (tarjima)'}</figcaption>
            <blockquote className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-800 dark:text-ink-100">“{uz}”</blockquote>
          </figure>
        )}
        <figure lang={ru ? 'ru' : 'en'} className="rounded-2xl bg-brand-50/70 p-5 dark:bg-brand-400/10">
          <figcaption className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">{ru ? 'Русский' : 'English'}</figcaption>
          <blockquote className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-800 dark:text-ink-100">“{ru ?? t.textEn}”</blockquote>
        </figure>
      </div>
      <p className="muted mt-4 text-xs">
        {t.authorRole === 'parent' ? tr('Parent of {name}', { name }) : name} · {formatDate(t.messageDate, lang)}
        {t.sourceUrl && <> · <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="hover:underline">{tr('original post')}</a></>}
      </p>
    </article>
  );
}
