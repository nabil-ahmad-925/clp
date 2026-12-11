import type { Metadata } from 'next';
import { Suspense } from 'react';
import CareersRoute from '@/components/careers/CareersRoute';

// A partner's careers page: /careers/?p=<slug> (read in the browser, as partner pages are; see CareersRoute).
export const metadata: Metadata = {
  title: { absolute: 'Careers - Compete Like Pros™' },
};

export default function CareersPage() {
  return (
    <Suspense>
      <CareersRoute />
    </Suspense>
  );
}
