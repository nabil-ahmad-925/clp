import type { Metadata } from 'next';
import OverviewPage from '@/components/member/overview/OverviewPage';

export const metadata: Metadata = { title: { absolute: 'My Account - Compete Like Pros™' }, alternates: { canonical: '/account/' } };

/** My Account › Overview (components/member/overview). */
export default function Page() {
  return <OverviewPage />;
}
