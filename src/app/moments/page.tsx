import type { Metadata } from 'next';
import { Suspense } from 'react';
import MomentsPage from '@/components/moments/MomentsPage';

// A member's Moments: the albums they joined with a host's code (/moments/), one album (/moments/?album=<id>). Known
// only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'Moments - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <MomentsPage />
    </Suspense>
  );
}
