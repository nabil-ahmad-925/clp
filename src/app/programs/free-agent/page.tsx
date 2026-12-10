import type { Metadata } from 'next';
import FreeAgentPage from '@/components/people/programs/FreeAgentPage';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'Free Agent Program - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <FreeAgentPage />;
}
