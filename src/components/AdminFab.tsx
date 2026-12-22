import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings2 } from 'lucide-react';
import { useSiteData } from '@/data/store';

/** Floating bottom-right entry point to the admin panel. Not shown on phones (it covered the page): use /admin there. */
export function AdminFab() {
  const { data, mode } = useSiteData();
  const newLeads = data.leads.filter((l) => l.status === 'new').length;
  if (mode === 'local' && import.meta.env.PROD) return null;
  return (
    <motion.div className="fixed bottom-6 right-6 z-40 max-sm:hidden [@media(any-hover:none)_and_(max-height:500px)]:hidden" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 260, damping: 20 }}>
      <Link to="/admin" aria-label="Admin panel"
        className="group relative flex h-12 items-center gap-2 rounded-full bg-ink-900 pl-3.5 pr-3.5 text-sm font-semibold text-white shadow-lift ring-1 ring-white/10 transition hover:bg-brand-600 sm:pr-4 dark:bg-white dark:text-ink-900 dark:hover:bg-brand-500 dark:hover:text-white">
        <Settings2 className="h-5 w-5 transition group-hover:rotate-90" />
        <span className="hidden sm:inline">Admin</span>
        {newLeads > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-500 px-1 text-[11px] font-bold text-white ring-2 ring-white dark:ring-ink-950">{newLeads}</span>
        )}
      </Link>
    </motion.div>
  );
}
