import type { Metadata } from 'next';
import { Suspense } from 'react';
import SharedDesignPage from '@/components/share/SharedDesignPage';

// A shared studio design (/design/?s=…, from Share this design). A static export knows the design only in the browser,
// so it reads the address there; it's private, so search engines never list it.
export const metadata: Metadata = {
  title: { absolute: 'Shared Design - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <SharedDesignPage />
    </Suspense>
  );
}
