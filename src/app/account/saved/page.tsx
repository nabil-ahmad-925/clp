import type { Metadata } from 'next';
import SavedPage from '@/components/member/saved/SavedPage';

export const metadata: Metadata = { title: { absolute: 'Saved Partners - Compete Like Pros™' }, alternates: { canonical: '/account/saved/' } };

/** My Account › Saved Partners (components/member/saved). */
export default function Page() {
  return <SavedPage />;
}
