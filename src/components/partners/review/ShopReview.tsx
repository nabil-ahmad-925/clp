'use client';

import { orderReviewEligibility, sendOrderReview, type OrderLink } from '@/content/partnerPages';
import ReviewBox from './ReviewBox';

/**
 * Under a partner's store order (the buyer's confirmation link, T069): once it is delivered or picked up, its buyer can
 * rate it and write a review (once). It shows on the partner's page as a verified purchase.
 */
export default function ShopReview({ link }: { link: OrderLink }) {
  return (
    <ReviewBox
      noun="order"
      linkKey={`${link.orderId}:${link.checkoutId}:${link.token}`}
      load={() => orderReviewEligibility(link)}
      send={(rating, text) => sendOrderReview(link, rating, text)}
      waiting="Once your order is delivered or picked up, you can review it here."
    />
  );
}
