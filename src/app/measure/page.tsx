import type { Metadata } from 'next';
import { Suspense } from 'react';
import MeasurePage from '@/components/measure/MeasurePage';

// A person's private measurement link (/measure/?id=…&p=…&t=…, sent by their coach from the product builder). A static
// export knows the person only in the browser, so it reads the address there; it's private, so search engines never
// list it.
export const metadata: Metadata = {
  title: { absolute: 'Your Measurements - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <MeasurePage />
    </Suspense>
  );
}
