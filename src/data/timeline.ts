import type { TimelineYear } from '@/types';

/**
 * DEMO DATA — academy milestones are placeholders. Replace with the centre's real history.
 * Achievement counts and top results on the Timeline page are computed from the student dataset.
 */
export const TIMELINE: TimelineYear[] = [
  {
    year: 2023,
    title: 'The beginning',
    milestones: ['The centre opened in Karshi', 'First IELTS and General English groups', 'First mock exam day'],
    isDemo: true,
  },
  {
    year: 2024,
    title: 'A year of growth',
    milestones: ['Mathematics programme launched', 'Weekly Speaking club', 'Teaching team expanded'],
    isDemo: true,
  },
  {
    year: 2025,
    title: 'New programmes',
    milestones: ['SAT preparation course opened', 'Certificate-based result verification introduced', 'Intensive summer groups'],
    isDemo: true,
  },
  {
    year: 2026,
    title: 'Results website',
    milestones: ['Open, verifiable results platform', 'Consent-based publishing policy', 'Online mock-test system'],
    isDemo: true,
  },
];
