import { Link } from 'react-router-dom';
import { useSeo } from '@/hooks/useSeo';

export default function NotFound({ title = 'Page not found', text = 'The page you are looking for doesn’t exist or has moved.' }: { title?: string; text?: string }) {
  useSeo(title);
  return (
    <section className="container grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">{title}</h1>
        <p className="muted mt-2">{text}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn-primary">Home</Link>
          <Link to="/results" className="btn-secondary">Results</Link>
        </div>
      </div>
    </section>
  );
}
