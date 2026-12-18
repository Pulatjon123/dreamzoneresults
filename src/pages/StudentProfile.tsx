import { useCallback, useMemo, useState } from 'react';
import { BookLessonCard } from '@/components/BookLesson';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, FileBadge, GraduationCap, Loader2, PlayCircle, Share2, ShieldCheck, Timer, VideoOff } from 'lucide-react';
import { useStudents } from '@/data/StudentsContext';
import { useSeo } from '@/hooks/useSeo';
import { EXAMS, formatScore } from '@/lib/exams';
import { compareByScore } from '@/lib/stats';
import { formatDate } from '@/lib/utils';
import { Avatar, DemoBadge, DemoNotice, ErrorState, Reveal, VerifiedBadge } from '@/components/ui';
import { ScoreComparison } from '@/components/ScoreComparison';
import { ThanksCard } from '@/components/ThanksWall';
import { useThanks } from '@/data/thanks';
import { StoryCardModal } from '@/components/StoryCardModal';
import { ResultCard } from '@/components/StudentCard';
import NotFound from './NotFound';

export default function StudentProfile() {
  const { slug } = useParams();
  const { students, status, error, reload } = useStudents();
  const s = students.find((x) => x.slug === slug);
  const [storyOpen, setStoryOpen] = useState(false);
  const { thanks } = useThanks();
  const closeStory = useCallback(() => setStoryOpen(false), []);

  useSeo(
    s ? `${s.fullName} — ${EXAMS[s.examType].label} ${formatScore(s.examType, s.finalScore)}` : 'Student profile',
    s ? s.startingScore !== null
        ? `${s.fullName} raised their ${EXAMS[s.examType].label} score from ${formatScore(s.examType, s.startingScore)} to ${formatScore(s.examType, s.finalScore)}${s.studyDurationMonths !== null ? ` in ${s.studyDurationMonths} months` : ''}.`
        : `${s.fullName} achieved ${EXAMS[s.examType].label} ${formatScore(s.examType, s.finalScore)}.` : undefined,
  );

  const similar = useMemo(
    () => (s ? students.filter((x) => x.examType === s.examType && x.id !== s.id).sort(compareByScore).slice(0, 3) : []),
    [students, s],
  );

  if (status === 'loading')
    return <div className="grid min-h-[60vh] place-items-center" role="status"><Loader2 className="h-7 w-7 animate-spin text-brand-600" /><span className="sr-only">Loading</span></div>;
  if (status === 'error') return <div className="container py-16"><ErrorState message={error} onRetry={reload} /></div>;
  if (!s) return <NotFound title="Student not found" text="This profile doesn’t exist, or the student has not consented to publishing it." />;

  const exam = EXAMS[s.examType];
  const facts = [
    { icon: FileBadge, label: 'Exam', value: exam.label },
    { icon: Timer, label: 'Study time', value: s.studyDurationMonths !== null ? `${s.studyDurationMonths} months` : 'Not published' },
    { icon: CalendarDays, label: 'Result date', value: formatDate(s.achievementDate) },
    { icon: GraduationCap, label: 'Teacher', value: s.teacher },
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink-100 dark:border-white/5">
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="container relative py-10 sm:py-14">
          <Link to="/results" className="btn-ghost -ml-3 mb-6"><ArrowLeft className="h-4 w-4" /> All results</Link>
          {s.isDemo && <DemoNotice className="mb-8">This profile is a fictional sample — not a real student.</DemoNotice>}
          <div className="grid items-center gap-8 md:grid-cols-[auto_1fr_auto]">
            <Reveal>
              <div className="relative">
                <Avatar name={s.fullName} photo={s.photo} size={168} rounded="rounded-[2rem]" className="shadow-lift" />
                {s.isVerified && (
                  <span className="absolute -bottom-3 left-1/2 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full bg-emerald-500 text-white ring-4 ring-white dark:ring-ink-950" title="Verified">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                )}
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="flex flex-wrap gap-2">
                <VerifiedBadge verified={s.isVerified} />
                {s.isDemo && <DemoBadge />}
              </div>
              <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{s.fullName}</h1>
              <p className="muted mt-2 text-lg">
                {exam.label}:{' '}
                {s.startingScore !== null && <><span className="font-semibold text-ink-700 dark:text-ink-200">{formatScore(s.examType, s.startingScore)}</span> →{' '}</>}
                <span className="font-bold text-brand-600 dark:text-brand-400">{formatScore(s.examType, s.finalScore)}</span>
                {s.studyDurationMonths !== null && <> · in {s.studyDurationMonths} months</>}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
                <button className="btn-secondary" onClick={() => setStoryOpen(true)}><Share2 className="h-4 w-4" /> Share this result</button>
                <a href="#enroll" className="btn-primary">I want a result like this</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container grid gap-8 py-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <Reveal><ScoreComparison s={s} /></Reveal>

          <Reveal>
            <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="card p-4">
                  <f.icon className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
                  <dt className="muted mt-3 text-xs">{f.label}</dt>
                  <dd className="mt-0.5 text-sm font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          {thanks.filter((t) => t.student.id === s.id).map((t) => (
            <Reveal key={t.id}>
              <div>
                <h2 className="mb-3 text-xl font-bold">{t.authorRole === 'parent' ? 'A message from their parent' : 'Their thank-you message'}</h2>
                <ThanksCard t={t} />
              </div>
            </Reveal>
          ))}

          <Reveal>
            <article className="card p-6 sm:p-8">
              <h2 className="text-xl font-bold">Success story</h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink-700 dark:text-ink-200">{s.story}</p>
            </article>
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2">
            <Reveal>
              <div className="card h-full p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold"><FileBadge className="h-5 w-5 text-brand-600" /> Certificate</h2>
                {s.certificateImage ? (
                  <a
                    href={s.certificateImage}
                    target="_blank"
                    rel="noreferrer"
                    className="group mt-4 block rounded-2xl bg-white p-1.5 shadow-lift ring-1 ring-ink-200 transition hover:-translate-y-0.5 dark:bg-ink-800 dark:ring-white/10"
                  >
                    <span className="block aspect-[1000/1414] overflow-hidden rounded-xl bg-white">
                      <img
                        src={s.certificateImage}
                        alt={`${s.fullName}’s IELTS certificate (personal details blurred)`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                    </span>
                  </a>
                ) : (
                  <div className="mt-4 grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-ink-200 bg-ink-50/60 p-6 text-center text-sm text-ink-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-ink-400">
                    <div>
                      <FileBadge className="mx-auto mb-2 h-8 w-8 opacity-50" />
                      {s.isDemo ? 'Demo record — no fake certificate is shown.' : 'No certificate image uploaded yet.'}
                      <p className="mt-1 text-xs">Personal details (passport, TRF number) are covered before upload.</p>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="card h-full p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold"><PlayCircle className="h-5 w-5 text-brand-600" /> Video review</h2>
                {s.videoUrl ? (
                  <video className="mt-4 aspect-video w-full rounded-xl bg-black" src={s.videoUrl} controls preload="none" />
                ) : (
                  <div className="mt-4 grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-ink-200 bg-ink-50/60 p-6 text-center text-sm text-ink-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-ink-400">
                    <div><VideoOff className="mx-auto mb-2 h-8 w-8 opacity-50" />No video or audio review available.</div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>

          {similar.length > 0 && (
            <div>
              <h2 className="mb-4 text-xl font-bold">Similar results</h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{similar.map((x) => <ResultCard key={x.id} s={x} />)}</div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" id="enroll">
          <div className="card p-6 sm:p-7">
            <BookLessonCard title="I want a result like this" text={`Book a free trial lesson: we’ll assess your level and build a personal ${exam.label} plan. One click opens a chat with our administrator on Telegram.`} />
          </div>
          <p className="muted mt-4 text-center text-xs">
            Is this your profile? <Link to={`/contact?profile=${s.slug}#remove-result`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">Remove my result</Link>
          </p>
        </aside>
      </section>

      <StoryCardModal student={s} open={storyOpen} onClose={closeStory} />
    </>
  );
}
