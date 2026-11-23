import type { Metadata } from 'next';
import { Suspense } from 'react';
import DonatePage from '@/components/partners/donate/page/DonatePage';

// A partner's donation payment page (/donate/?p=<slug>, from their Donate button).
export const metadata: Metadata = {
  title: { absolute: 'Donate - Compete Like Pros™' },
  robots: { index: false },
};

export default function Donate() {
  return (
    <Suspense>
      <DonatePage />
    </Suspense>
  );
}
