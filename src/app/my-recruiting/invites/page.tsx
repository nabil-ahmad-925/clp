import type { Metadata } from 'next';
import Approvals from '@/components/people/recruiting/Approvals';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'Invites & Approvals - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <Approvals />;
}
