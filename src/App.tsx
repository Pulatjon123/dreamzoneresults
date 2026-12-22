import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { EnglishOnly, useI18n } from '@/i18n';
import Home from '@/pages/Home';

const Results = lazy(() => import('@/pages/Results'));
const StudentProfile = lazy(() => import('@/pages/StudentProfile'));
const Timeline = lazy(() => import('@/pages/Timeline'));
const Stats = lazy(() => import('@/pages/Stats'));
const Contact = lazy(() => import('@/pages/Contact'));
const Thanks = lazy(() => import('@/pages/Thanks'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const AdminApp = lazy(() => import('@/pages/admin/AdminApp'));

function PageLoader() {
  const { t } = useI18n();
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-label={t('Loading')}>
      <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
    </div>
  );
}

export default function App() {
  return (
    <PageErrorBoundary loader={<PageLoader />}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="admin/*" element={<EnglishOnly><AdminApp /></EnglishOnly>} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="results" element={<Results />} />
            <Route path="students/:slug" element={<StudentProfile />} />
            <Route path="testimonials" element={<Thanks />} />
            <Route path="thanks" element={<Navigate to="/testimonials" replace />} />
            <Route path="timeline" element={<Timeline />} />
            <Route path="statistics" element={<Stats />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </PageErrorBoundary>
  );
}
