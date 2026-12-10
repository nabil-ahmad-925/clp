import type { Metadata } from 'next';
import RecruitingOverview from '@/components/people/recruiting/RecruitingOverview';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'My Recruiting - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <RecruitingOverview />;
}
