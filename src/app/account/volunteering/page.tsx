import type { Metadata } from 'next';
import VolunteeringPage from '@/components/member/volunteering/VolunteeringPage';

export const metadata: Metadata = { title: { absolute: 'Volunteering - Compete Like Pros™' }, alternates: { canonical: '/account/volunteering/' } };

/** My Account › Volunteering (components/member/volunteering). */
export default function Page() {
  return <VolunteeringPage />;
}
