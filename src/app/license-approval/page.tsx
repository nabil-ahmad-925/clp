import type { Metadata } from 'next';
import { Suspense } from 'react';
import LicenseApprovalPage from '@/components/approval/LicenseApprovalPage';

// An art owner's no-account link (/license-approval/?id=…&t=…, from CLP's approval e-mail). A static export knows the
// design only in the browser, so it reads the address there; it's private, so search engines never list it.
export const metadata: Metadata = {
  title: { absolute: 'Design Approval - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <LicenseApprovalPage />
    </Suspense>
  );
}
