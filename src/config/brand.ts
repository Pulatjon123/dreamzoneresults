/** Editable site settings. Defaults below; the admin panel (Settings) overrides them. */
export interface Brand {
  name: string;
  foundedYear: number;
  city: string;
  phone: string;
  telegram: string;
  instagram: string;
  address: string;
  /** Link to the centre on Yandex Maps (or Google Maps). Used for the map and the "open map" button. */
  mapsUrl: string;
  /** Fallback map search text, used only when mapsUrl is empty. */
  mapsQuery: string;
  workingHours: string;
}

export const DEFAULT_BRAND: Brand = {
  name: 'Dream Zone',
  foundedYear: 2023,
  city: 'Karshi',
  phone: '+998 95 150 16 66',
  telegram: 'https://t.me/dreamzone_edu',
  instagram: '@dreamzone_edu',
  address: 'Karshi, Pakhtazar neighbourhood',
  mapsUrl: 'https://yandex.uz/maps/org/dream_zone_lc/79361281394/',
  mapsQuery: 'Dream Zone, Pakhtazar, Karshi, Uzbekistan',
  workingHours: 'Mon–Sat, 09:00–20:00', // PLACEHOLDER
};

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
/** Accepts "@handle", "handle" or a full instagram.com link. */
export const instagramHandle = (v: string) => {
  const m = v.trim().match(/instagram\.com\/([^/?#]+)/i);
  const h = (m ? m[1] : v.trim()).replace(/^@/, '');
  return h ? `@${h}` : '';
};
export const instagramUrl = (v: string) => {
  const h = instagramHandle(v).slice(1);
  return h ? `https://www.instagram.com/${h}/` : '';
};

/** Map links: a Yandex Maps organisation link gets the official embeddable widget; otherwise fall back to Google Maps search. */
export function mapLinks(b: Pick<Brand, 'mapsUrl' | 'mapsQuery'>, lang: 'en' | 'uz' | 'ru' = 'en') {
  const url = (b.mapsUrl ?? '').trim();
  const y = url.match(/yandex\.[a-z.]+\/maps\/org\/([^/?#]+)\/(\d+)/i);
  if (y) return { open: url, embed: `https://yandex.uz/map-widget/v1/org/${y[1]}/${y[2]}/?lang=${lang === 'ru' ? 'ru_RU' : 'en_US'}`, label: 'Open in Yandex Maps' as const };
  const q = encodeURIComponent(b.mapsQuery || '');
  return {
    open: url || `https://www.google.com/maps/search/?api=1&query=${q}`,
    embed: `https://maps.google.com/maps?q=${q}&z=15&output=embed`,
    label: url ? ('Open map' as const) : ('Open in Google Maps' as const),
  };
}

export const COURSES = ['IELTS', 'SAT', 'Mathematics', 'General English'] as const;

/** The administrator's Telegram chat. "Book a free lesson" opens it with bookingMessage already typed in. */
export const ADMIN_TELEGRAM = 'https://t.me/DreamZone_Admin';
/** Always starts in Uzbek for the administrator, then repeats in English or, on the Russian site, in Russian. */
export const bookingMessage = (lang: 'en' | 'uz' | 'ru') =>
  `Assalomu alaykum, men birinchi darsga yozilmoqchiman.\n${lang === 'ru' ? 'Здравствуйте, я хочу записаться на первый урок.' : 'Hello, I would like to book my first lesson.'}`;
export const bookingChatUrl = (lang: 'en' | 'uz' | 'ru') => `${ADMIN_TELEGRAM}?text=${encodeURIComponent(bookingMessage(lang))}`;
