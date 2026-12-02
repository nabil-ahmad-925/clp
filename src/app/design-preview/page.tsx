import type { Metadata } from 'next';
import { Suspense } from 'react';
import StudioPreview from '@/components/shop/preview/StudioPreview';

// The admin's Design library › Preview in Design Tool: the design studio as buyers get it, in a frame. Nothing is kept,
// and search engines never list it.
export const metadata: Metadata = {
  title: { absolute: 'Design Tool Preview - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <StudioPreview />
    </Suspense>
  );
}
