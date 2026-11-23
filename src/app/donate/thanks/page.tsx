import type { Metadata } from 'next';
import { Suspense } from 'react';
import DonateThanks from '@/components/partners/donate/page/DonateThanks';

// After a donation (/donate/thanks/?p=<slug>): where the partner's payment link sends supporters back.
export const metadata: Metadata = {
  title: { absolute: 'Thank you - Compete Like Pros™' },
  robots: { index: false },
};

export default function DonateThanksPage() {
  return (
    <Suspense>
      <DonateThanks />
    </Suspense>
  );
}
