import { BookLessonCard } from '@/components/BookLesson';
import { Clock, MapPin, Phone, Send, ExternalLink, Instagram } from 'lucide-react';
import { instagramHandle, instagramUrl, mapLinks, phoneHref, telegramHandle } from '@/config/brand';
import { useBrand } from '@/data/store';
import { useSeo } from '@/hooks/useSeo';
import { Reveal } from '@/components/ui';

export default function Contact() {
  const BRAND = useBrand();
  useSeo('Contact', 'Book a free trial lesson or reach us by Telegram, Instagram or phone.');
  const map = mapLinks(BRAND);

  return (
    <section className="container py-12 sm:py-16">
      <header className="max-w-2xl">
        <span className="eyebrow">Contact</span>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Take the first step today</h1>
        <p className="muted mt-3 text-lg">Book a free trial lesson — we’ll assess your level and build a plan for your goal.</p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <div id="register" className="card scroll-mt-24 p-6 sm:p-8">
            <BookLessonCard />
          </div>
        </Reveal>

        <div className="space-y-4">
          <Reveal delay={0.05}>
            <div className="grid gap-3 sm:grid-cols-2">
              <a href={BRAND.telegram} target="_blank" rel="noreferrer" className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-500 text-white"><Send className="h-5 w-5" /></span>
                <span><span className="block font-bold">Telegram</span><span className="muted text-sm">{telegramHandle(BRAND.telegram)}</span></span>
              </a>
              <a href={phoneHref(BRAND.phone)} className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500 text-white"><Phone className="h-5 w-5" /></span>
                <span><span className="block font-bold">Call us</span><span className="muted text-sm tabular-nums">{BRAND.phone}</span></span>
              </a>
              {BRAND.instagram && (
                <a href={instagramUrl(BRAND.instagram)} target="_blank" rel="noreferrer" className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift sm:col-span-2">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 via-rose-500 to-fuchsia-600 text-white"><Instagram className="h-5 w-5" /></span>
                  <span><span className="block font-bold">Instagram</span><span className="muted text-sm">{instagramHandle(BRAND.instagram)}</span></span>
                </a>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="card overflow-hidden">
              <div className="aspect-[16/10] bg-ink-100 dark:bg-white/5">
                <iframe title="Map" src={map.embed} className="h-full w-full border-0 dark:opacity-85 dark:invert-[.9] dark:hue-rotate-180" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
              <div className="space-y-3 p-5 text-sm">
                <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{BRAND.address}</p>
                <p className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{BRAND.workingHours}</p>
                <a href={map.open} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline dark:text-brand-400">{map.label} <ExternalLink className="h-3.5 w-3.5" /></a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
