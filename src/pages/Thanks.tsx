import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useSeo } from '@/hooks/useSeo';
import { useI18n } from '@/i18n';
import { thanksText, useThanks } from '@/data/thanks';
import { ThanksCard, ThanksCount } from '@/components/ThanksWall';
import { cn, teachersOf } from '@/lib/utils';

const PAGE = 24;

export default function Thanks() {
  const { t: tr, lang } = useI18n();
  useSeo(tr('Testimonials'), tr('Messages our students sent their teachers when their results came out.'));
  const { thanks, loading } = useThanks();
  const [q, setQ] = useState('');
  const [teacher, setTeacher] = useState('');
  const [visible, setVisible] = useState(PAGE);

  const teachers = useMemo(() => [...new Set(thanks.flatMap((t) => teachersOf(t.student.teacher)))].sort(), [thanks]);
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return thanks.filter(
      (t) =>
        (!n || t.student.fullName.toLowerCase().includes(n) || thanksText(t, lang).toLowerCase().includes(n)) &&
        (!teacher || teachersOf(t.student.teacher).includes(teacher)),
    );
  }, [thanks, q, teacher, lang]);

  return (
    <section className="container py-12 sm:py-16">
      <header className="max-w-3xl">
        <span className="eyebrow">{tr('In their own words')}</span>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">{tr('Testimonials')}</h1>
        <p className="muted mt-3 text-lg">
          {tr('Messages students sent their teachers the day their results came out. They were written in Uzbek and are shown here in English; open any card to read the original.')}
        </p>
        {!loading && <div className="mt-5"><ThanksCount n={thanks.length} /></div>}
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">{tr('Search messages')}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <input className="input pl-10" placeholder={tr('Search by name or words…')} value={q} onChange={(e) => { setQ(e.target.value); setVisible(PAGE); }} />
        </label>
        <label className="sm:w-64">
          <span className="sr-only">{tr('Teacher')}</span>
          <select className="input cursor-pointer" value={teacher} onChange={(e) => { setTeacher(e.target.value); setVisible(PAGE); }}>
            <option value="">{tr('All teachers')}</option>
            {teachers.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>

      {loading ? (
        <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton mb-4 h-56 break-inside-avoid rounded-3xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <p className="muted mt-12 text-center">{tr(thanks.length ? 'No testimonials match your search.' : 'Testimonials will appear here soon.')}</p>
      ) : (
        <>
          <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {filtered.slice(0, visible).map((t, i) => (
              <motion.div
                key={t.id}
                className="mb-4 break-inside-avoid"
                initial={{ opacity: 0, y: 24, rotate: i % 2 ? 0.6 : -0.6 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
              >
                <ThanksCard t={t} className="transition-shadow hover:shadow-lift" />
              </motion.div>
            ))}
          </div>
          {visible < filtered.length && (
            <div className="mt-6 text-center">
              <button type="button" className={cn('btn-secondary')} onClick={() => setVisible((v) => v + PAGE)}>
                {tr('Show more ({n})', { n: filtered.length - visible })}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
