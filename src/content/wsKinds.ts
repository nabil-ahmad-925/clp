import { mfg } from './manufacturingApi';
import { call } from './partnerPages';

/**
 * The newer kinds of Wholesale item (clp-api shared/public-extras.mjs): one offered For Rent or Both, a Quote Only one's
 * terms, and a kit of several products. The pure parts are checked without a browser.
 */
export type WsRental = { day: number; week: number; deposit: number; gap: number; pickup: boolean; deliver: number; setup: number; damage: string };
export type WsQuote = { show: 'none' | 'from' | 'range'; deposit: number; reply: number; days: number; from?: number; to?: number };
export type WsBundle = { items: { id: string; name: string; qty: number; sizes: string[]; photo: string }[]; ship: 'split' | 'clp'; packages: number; shipping?: number; lead: string };
/** A pre-order product's terms (clp-api shared/public-extras.mjs, preorder-shop.mjs). */
export type WsPreorder = { closes: string; min: number; pay: 'now' | 'close'; refundTiers: boolean; apart: boolean };
/** `team`: its price breaks are print on demand's team discounts (the supplier's bulk prices passed on). */
export type WsKindFields = { offer?: 'rent' | 'both'; rental?: WsRental; quote?: WsQuote; bundle?: WsBundle; preorder?: WsPreorder; team?: boolean };

/** What everyone's pre-orders of a product add up to so far. */
export const preorderTally = (id: string) => call<{ preorder: { pieces: number; orders: number } }>(mfg(`/wholesale-studio/${encodeURIComponent(id)}?view=preorder`));
/** Whole days until a pre-order closes (0: closes today, negative: closed). */
export const daysLeft = (closes: string, now = new Date()) => Math.round((Date.parse(`${closes}T00:00:00Z`) - Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`)) / 86_400_000);
/** "Dec 22" */
export const shortDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

const usd = (n: number) => `$${n.toFixed(2)}`;
/** Days from the first to the last, both counted (0: not a range). */
export const daysBetween = (from: string, to: string) => (from && to && to >= from ? Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000) + 1 : 0);
/** Rent for those days, as the API works it out: whole weeks at the week rate, the rest by the day. */
export function rentFor(r: Pick<WsRental, 'day' | 'week'>, days: number) {
  const weeks = r.week ? Math.floor(days / 7) : 0;
  const rest = days - weeks * 7;
  return Math.round((weeks * r.week + (r.day ? rest * r.day : r.week ? Math.ceil(rest / 7) * r.week : 0)) * 100) / 100;
}
export const rateWords = (r: WsRental) => [r.day ? `${usd(r.day)} a day` : '', r.week ? `${usd(r.week)} a week` : ''].filter(Boolean).join(' · ');

/** A Quote Only item's price line and terms, in words. */
export function quoteWords(q: WsQuote) {
  const price = q.show === 'from' && q.from ? `From ${usd(q.from)}` : q.show === 'range' && q.from && q.to ? `${usd(q.from)}–${usd(q.to)} each` : '';
  const deposit = q.deposit ? `${q.deposit}% deposit to start` : 'deposit set on your quote';
  return { price, terms: `We reply within ${q.reply} business day${q.reply === 1 ? '' : 's'} · ${deposit} · quotes last ${q.days} days` };
}

/** A kit's sizes as the quote request says them: "Jersey M · Shorts ×2 L". */
export const kitLine = (b: WsBundle, picked: Record<string, string>) => b.items.map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}${picked[i.id] ? ` ${picked[i.id]}` : ''}`).join(' · ');
export const kitMissing = (b: WsBundle, picked: Record<string, string>) => b.items.filter((i) => i.sizes.length > 1 && !picked[i.id]).map((i) => i.name);

/** A rentable item's free units each day (from `from`, six weeks). */
export const rentalDays = (id: string, from: string) => call<{ days: { day: string; free: number }[] }>(`/wholesale/catalog?view=rental-days&product=${encodeURIComponent(id)}&from=${from}`);
export type RentAsk = { from: string; to: string; units: number; how: 'pickup' | 'deliver'; setup: boolean; note: string; renter: { name: string; email: string; phone: string } };
/** A rental request: CLP confirms it (it holds nothing until then). */
export const requestRental = (id: string, rent: RentAsk) =>
  call<{ request: { id: string; from: string; to: string; units: number; price: number; deposit: number } }>(`/wholesale/products/${encodeURIComponent(id)}/notify`, { method: 'POST', body: JSON.stringify({ rent }) });
