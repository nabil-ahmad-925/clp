import type { Metadata } from 'next';
import ConsentPage from '@/components/member/consent/ConsentPage';

export const metadata: Metadata = { title: { absolute: 'Contact & Consent - Compete Like Pros™' }, alternates: { canonical: '/account/consent/' } };

/** My Account › Contact & Consent (components/member/consent). */
export default function Page() {
  return <ConsentPage />;
}
