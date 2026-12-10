import type { Metadata } from 'next';
import PrivacyData from '@/components/people/recruiting/PrivacyData';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'Privacy & Data - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <PrivacyData />;
}
