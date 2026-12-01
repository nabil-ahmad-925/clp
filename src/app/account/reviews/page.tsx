import type { Metadata } from 'next';
import ReviewsPage from '@/components/member/reviews/ReviewsPage';

export const metadata: Metadata = { title: { absolute: 'Reviews to Write - Compete Like Pros™' }, alternates: { canonical: '/account/reviews/' } };

/** My Account › Reviews to Write (components/member/reviews). */
export default function Page() {
  return <ReviewsPage />;
}
