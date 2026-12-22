import { BookLessonCard } from '@/components/BookLesson';
import { Clock, MapPin, ExternalLink } from 'lucide-react';
import { instagramUrl, mapLinks, phoneHref } from '@/config/brand';
import { useBrand } from '@/data/store';
import { hoursText, useI18n } from '@/i18n';
import { useSeo } from '@/hooks/useSeo';
import { Reveal } from '@/components/ui';
import { SocialIcons } from '@/components/ui/social-icon';

export default function Contact() {
  const { t, tx, lang } = useI18n();
  const BRAND = useBrand();
  useSeo(t('Contact'), t('Book a free trial lesson or reach us by Telegram, Instagram or phone.'));
  const map = mapLinks(BRAND, lang);

  return (
    <section className="container py-12 sm:py-16">
      <header className="max-w-2xl">
        <span className="eyebrow">{t('Contact')}</span>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">{t('Take the first step today')}</h1>
        <p className="muted mt-3 text-lg">{t('Book a free trial lesson — we’ll assess your level and build a plan for your goal.')}</p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <div id="register" className="card scroll-mt-24 p-6 sm:p-8">
            <BookLessonCard />
          </div>
        </Reveal>

        <div className="space-y-4">
          <Reveal delay={0.05}>
            <SocialIcons
              large
              className="justify-center py-2"
              call={phoneHref(BRAND.phone)}
              telegram={BRAND.telegram}
              instagram={BRAND.instagram ? instagramUrl(BRAND.instagram) : undefined}
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="card overflow-hidden">
              <div className="aspect-[16/10] bg-ink-100 dark:bg-white/5">
                <iframe title={t('Map')} src={map.embed} className="h-full w-full border-0 dark:opacity-85 dark:invert-[.9] dark:hue-rotate-180" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
              <div className="space-y-3 p-5 text-sm">
                <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{tx(BRAND.address)}</p>
                <p className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{hoursText(BRAND.workingHours, lang)}</p>
                <a href={map.open} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold phone:py-2 text-brand-600 hover:underline dark:text-brand-400">{t(map.label)} <ExternalLink className="h-3.5 w-3.5" /></a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
