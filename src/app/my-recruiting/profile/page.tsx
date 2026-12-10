import type { Metadata } from 'next';
import ProfileDocs from '@/components/people/profile/ProfileDocs';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'Profile & Documents - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <ProfileDocs />;
}
