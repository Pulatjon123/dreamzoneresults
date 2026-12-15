import { useEffect } from 'react';
import { useBrand } from '@/data/store';

/** Per-route title + description. (For full SEO on profiles, pre-render or migrate to Next.js — see README.) */
export function useSeo(title: string, description?: string) {
  const { name } = useBrand();
  useEffect(() => {
    document.title = `${title} — ${name}`;
    if (description) {
      let m = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!m) {
        m = document.createElement('meta');
        m.name = 'description';
        document.head.appendChild(m);
      }
      m.content = description;
    }
  }, [title, description, name]);
}
