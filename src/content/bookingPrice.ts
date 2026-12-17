import type { PartnerUser } from './partnerSession';

/**
 * The host's Pricing & Fees as the booking pop-up gets it (GET /bookings/availability `pricing`): who pays CLP's booking
 * fee, the rate, and the partner discount live on this listing (who may use it, never whom by name). The API works out
 * the same lines when the booking is made (Compete-Like-Pro-Api @clp/core/pricing).
 */
export type BookingPricing = { fee: 'absorb' | 'pass'; rate: number; discount: { kind: 'percent' | 'amount'; value: number; who: 'members' | 'partners' | 'specific' } | null };
export type PriceShown = { subtotal: number; discount: number; fee: number; total: number };

const cents = (n: number) => Math.round(n * 100) / 100;

/** Whether the signed-in person gets the discount here. Specific partners: only the API knows, so the price shows without it. */
export const getsDiscount = (p: BookingPricing | null | undefined, user: PartnerUser | null) =>
  Boolean(p?.discount && user && ((p.discount.who === 'members' && user.access?.kind === 'member') || (p.discount.who === 'partners' && user.access?.kind === 'owner')));

/** What the booker pays: the discount first, then the fee added when the host passes it on. */
export function priceShown(subtotal: number, p: BookingPricing | null | undefined, eligible: boolean): PriceShown {
  if (!p || subtotal <= 0) return { subtotal, discount: 0, fee: 0, total: subtotal };
  const d = eligible ? p.discount : null;
  const off = d ? cents(Math.min(subtotal, d.kind === 'percent' ? (subtotal * d.value) / 100 : d.value)) : 0;
  const after = cents(subtotal - off);
  const fee = p.fee === 'pass' ? cents(after * p.rate) : 0;
  return { subtotal: cents(subtotal), discount: off, fee, total: cents(after + fee) };
}

/** "CLP Members save 10%" for someone not eligible (yet): signing in may get it. */
export function discountHint(p: BookingPricing | null | undefined, money: (n: number) => string) {
  if (!p?.discount || p.discount.who === 'specific') return '';
  const amount = p.discount.kind === 'percent' ? `${p.discount.value}%` : money(p.discount.value);
  return `${p.discount.who === 'members' ? 'CLP Members' : 'CLP Partners'} save ${amount}. Sign in to get it.`;
}

/** "$90" or "$92.70", as the booking pop-up shows money. */
export const bookingMoney = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** The host's Pricing & Fees for a listing (asked with one day). Null: CLP's own, or no answer (the price shows alone). */
export async function fetchBookingPricing(widgetId: number, listingId: string, day: string): Promise<BookingPricing | null> {
  const { fetchAvailability } = await import('./listings');
  return (await fetchAvailability(widgetId, listingId, [day])).pricing ?? null;
}

/** What a booked total is made of, for the guest: "Partner discount −$5 · includes CLP booking fee $1.35". */
export function bookedPriceNote(b: { discount?: number; discountLabel?: string; fee?: number; feeBy?: 'absorb' | 'pass' }) {
  return [b.discount ? `${b.discountLabel?.split(' · ')[0] || 'Partner discount'} −${bookingMoney(b.discount)}` : '', b.feeBy === 'pass' && b.fee ? `includes CLP booking fee ${bookingMoney(b.fee)}` : ''].filter(Boolean).join(' · ');
}
