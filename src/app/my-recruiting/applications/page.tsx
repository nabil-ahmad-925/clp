import type { Metadata } from 'next';
import MyApplications from '@/components/people/applications/MyApplications';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'My Applications - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <MyApplications />;
}
