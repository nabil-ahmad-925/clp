import type { Metadata } from 'next';
import { Suspense } from 'react';
import VerifyPage from '@/components/verify/VerifyPage';

// Checks the code on a school copy of an internship evaluation (/verify/?code=CLP-…). A static export reads the code in
// the browser; the page is a lookup, so search engines never list it.
export const metadata: Metadata = {
  title: { absolute: 'Verify a Document - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <VerifyPage />
    </Suspense>
  );
}
