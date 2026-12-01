import type { Metadata } from 'next';
import BookingsPage from '@/components/member/bookings/BookingsPage';

export const metadata: Metadata = { title: { absolute: 'My Bookings - Compete Like Pros™' }, alternates: { canonical: '/account/bookings/' } };

/** My Account › My Bookings (components/member/bookings). */
export default function Page() {
  return <BookingsPage />;
}
