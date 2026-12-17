'use client';

import { useEffect, useState } from 'react';
import { fetchBookingPricing, type BookingPricing } from '@/content/bookingPrice';

/**
 * The host's Pricing & Fees for the booking step (every priced listing, with or without a spot limit). Undefined while
 * it loads (the total shows a placeholder, never a price that would change), null when there is none or no answer.
 */
export function useBookingPricing(on: boolean, widgetId: number, listingId: string, day: string): BookingPricing | null | undefined {
  const [pricing, setPricing] = useState<{ key: string; value: BookingPricing | null } | null>(null);
  const key = `${widgetId}|${listingId}`;
  useEffect(() => {
    if (!on) return;
    let live = true;
    fetchBookingPricing(widgetId, listingId, day).then((value) => live && setPricing({ key, value }));
    return () => {
      live = false;
    };
    // One answer per listing: the day only has to be a bookable one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, key]);
  if (!on) return null;
  return pricing?.key === key ? pricing.value : undefined;
}
