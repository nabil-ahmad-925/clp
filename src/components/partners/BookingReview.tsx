'use client';

import { reviewEligibility, sendReview } from '@/content/partnerPages';
import ReviewBox from './review/ReviewBox';

/**
 * Under a booking (the guest's link): once they were checked in at a CLP Partner's session, they can rate it and write
 * a review (once). It shows on the partner's page as a verified review.
 */
export default function BookingReview({ id, token }: { id: string; token: string }) {
  return (
    <ReviewBox
      noun="session"
      linkKey={`${id}:${token}`}
      load={() => reviewEligibility(id, token)}
      send={(rating, text) => sendReview(id, token, rating, text)}
      waiting="After your session, once you’re checked in, you can review it here."
    />
  );
}
