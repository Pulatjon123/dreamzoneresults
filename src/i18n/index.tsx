import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MESSAGES } from './messages';
import { CONTENT } from './content';

export type Lang = 'en' | 'uz' | 'ru';
/** A text of the site itself, written in English. A key without translations is a compile error. */
export type MessageKey = keyof typeof MESSAGES;
type Vars = Record<string, string | number>;

export interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Translate a text of the site itself. */
  t: (key: MessageKey, vars?: Vars) => string;
  /** Translate a text that comes from the data. Shown as written when there is no translation. */
  tx: (text: string) => string;
}

const KEY = 'lang';
const Ctx = createContext<I18n | null>(null);
const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => String(vars[k] ?? m)) : s);

/** Uzbek unless the visitor picked another language earlier. */
function savedLang(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'en' || v === 'ru' ? v : 'uz';
  } catch {
    return 'uz';
  }
}

function lookup(lang: Lang, text: string): string {
  if (lang === 'en') return text;
  const row = (MESSAGES as Record<string, readonly [string, string]>)[text] ?? CONTENT[text];
  return row ? row[lang === 'uz' ? 0 : 1] : text;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState<Lang>(savedLang);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    setState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* storage unavailable: the choice holds until the page is reloaded */
    }
  }, []);
  const value = useMemo<I18n>(
    () => ({ lang, setLang, t: (key, vars) => fill(lookup(lang, key), vars), tx: (text) => lookup(lang, text) }),
    [lang, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const ENGLISH: I18n = { lang: 'en', setLang: () => {}, t: (key, vars) => fill(key, vars), tx: (text) => text };

/** Keeps the admin panel in English, including the components it shares with the public site. */
export function EnglishOnly({ children }: { children: ReactNode }) {
  useEffect(() => {
    const before = document.documentElement.lang;
    document.documentElement.lang = 'en';
    return () => {
      document.documentElement.lang = before;
    };
  }, []);
  return <Ctx.Provider value={ENGLISH}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used inside <LanguageProvider>');
  return ctx;
}

/** Renders the parts of a text between *stars* with `className`. */
export function Rich({ text, className }: { text: string; className: string }) {
  return (
    <>
      {text.split('*').map((part, i) => (i % 2 ? <span key={i} className={className}>{part}</span> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};

function dateText(day: number, month: number, year: number, lang: Lang) {
  const m = MONTHS[lang][month];
  if (lang === 'uz') return `${year}-yil ${day}-${m}`;
  return lang === 'ru' ? `${day} ${m} ${year} г.` : `${day} ${m} ${year}`;
}

export function formatDate(iso: string, lang: Lang = 'en') {
  const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
  return Number.isNaN(d.getTime()) ? iso : dateText(d.getDate(), d.getMonth(), d.getFullYear(), lang);
}

const DATE = '(\\d{1,2}) ([A-Z][a-z]+) (\\d{4})';
const SKILLS = '((?: \\([A-Za-z0-9., ]+\\)\\.?)*)';
type Rule = [RegExp, (m: string[], uz: boolean, date: (i: number) => string) => string];
const STORY_RULES: Rule[] = [
  [new RegExp(`^CEFR \\(Multilevel\\) (B1|B2|C1), overall score (\\d+)\\.?${SKILLS}$`), (m, uz) => `CEFR (Multilevel): ${m[1]}, ${uz ? 'umumiy ball' : 'общий балл'} ${m[2]}${(m[3] ?? '').replace(/\.$/, '')}.`],
  [new RegExp(`^An earlier CEFR result of (B1|B2|C1), overall score (\\d+), was announced on ${DATE}\\.$`), (m, uz, date) => (uz ? `Avvalgi CEFR natijasi (${m[1]}, ${m[2]} ball) ${date(3)}da e’lon qilingan.` : `Предыдущий результат CEFR (${m[1]}, балл ${m[2]}) объявлен ${date(3)}`)],
  [new RegExp(`^Date of issue on the certificate: ${DATE}\\.$`), (_, uz, date) => (uz ? `Sertifikat berilgan sana: ${date(1)}.` : `Дата выдачи сертификата: ${date(1)}`)],
  [new RegExp(`^IELTS( Academic)? band (\\d\\.\\d)\\.?${SKILLS}$`), (m, uz) => `IELTS${m[1] ?? ''}: ${m[2]} ${uz ? 'ball' : 'балла'}${(m[3] ?? '').replace(/\.$/, '')}.`],
  [/^((?:[A-Z]\w+ )*Group(?: \d+)?) student\.$/, (m, uz) => (uz ? `${m[1]} o‘quvchisi.` : `Группа: ${m[1]}.`)],
  [new RegExp(`^Result announced on the Dream Zone Telegram channel on ${DATE}\\.$`), (_, uz, date) => (uz ? `Natija Dream Zone Telegram kanalida ${date(1)}da e’lon qilingan.` : `Результат объявлен в Telegram-канале Dream Zone ${date(1)}`)],
  [new RegExp(`^Certificate published on the Dream Zone results channel on ${DATE}\\.$`), (_, uz, date) => (uz ? `Sertifikat Dream Zone natijalar kanalida ${date(1)}da e’lon qilingan.` : `Сертификат опубликован в канале результатов Dream Zone ${date(1)}`)],
  [new RegExp(`^Test date on the certificate: ${DATE}\\.$`), (_, uz, date) => (uz ? `Sertifikatdagi imtihon sanasi: ${date(1)}.` : `Дата экзамена в сертификате: ${date(1)}`)],
  [new RegExp(`^An earlier IELTS result of band (\\d\\.\\d) was announced on ${DATE}\\.$`), (m, uz, date) => (uz ? `Avvalgi IELTS natijasi (${m[1]}) ${date(2)}da e’lon qilingan.` : `Предыдущий результат IELTS (${m[1]}) объявлен ${date(2)}`)],
];

/**
 * Student stories are written in English from a few fixed sentences. When every sentence is one of them the
 * story is translated; a story in someone's own words is shown as written, never half translated.
 */
export function storyText(story: string, lang: Lang) {
  if (lang === 'en' || !story.trim()) return story;
  const out: string[] = [];
  for (const sentence of story.trim().split(/(?<=\.)\s+(?=[A-Z])/)) {
    let done: string | null = null;
    for (const [re, build] of STORY_RULES) {
      const m = sentence.match(re);
      if (!m) continue;
      done = build(m, lang === 'uz', (i) => dateText(Number(m[i]), MONTHS.en.indexOf(m[i + 1]), Number(m[i + 2]), lang));
      break;
    }
    if (done === null) return story;
    out.push(done);
  }
  return out.join(' ');
}

const DAYS: Record<string, [string, string]> = {
  Mon: ['Dush', 'Пн'], Tue: ['Sesh', 'Вт'], Wed: ['Chor', 'Ср'], Thu: ['Pay', 'Чт'], Fri: ['Jum', 'Пт'], Sat: ['Shan', 'Сб'], Sun: ['Yak', 'Вс'],
};
/** "Mon–Sat, 09:00–20:00" with the day names in the visitor's language. */
export const hoursText = (hours: string, lang: Lang) =>
  lang === 'en' ? hours : hours.replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, (d) => DAYS[d][lang === 'uz' ? 0 : 1]);
