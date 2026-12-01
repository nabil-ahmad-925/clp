import type { Metadata } from 'next';
import HouseholdPage from '@/components/member/household/HouseholdPage';

export const metadata: Metadata = { title: { absolute: 'Household & Guardians - Compete Like Pros™' }, alternates: { canonical: '/account/household/' } };

/** My Account › Household & Guardians (components/member/household). */
export default function Page() {
  return <HouseholdPage />;
}
