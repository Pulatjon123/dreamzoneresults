import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { useSeo } from '@/hooks/useSeo';

export default function NotFound({ title, text }: { title?: string; text?: string }) {
  const { t } = useI18n();
  const heading = title ?? t('Page not found');
  useSeo(heading);
  return (
    <section className="container grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">{heading}</h1>
        <p className="muted mt-2">{text ?? t('The page you are looking for doesn’t exist or has moved.')}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn-primary">{t('Home')}</Link>
          <Link to="/results" className="btn-secondary">{t('Results')}</Link>
        </div>
      </div>
    </section>
  );
}
