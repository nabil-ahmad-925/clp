/**
 * What a quote's bigger sizes add on top of its price per piece (clp-api shared/quote-size-adds.ts): CLP's size
 * upcharges, as the catalog shows them. The quote's total already includes them. Pure.
 */
export type SizeAdd = { size: string; qty: number; add: number };

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** What they come to in all (0 when none). */
export const addsTotal = (adds: SizeAdd[] | undefined) => Math.round((adds ?? []).reduce((n, a) => n + a.qty * a.add, 0) * 100) / 100;

/** "2 × 2XL +$2.00, 2 × 3XL +$4.00". */
export const addsWords = (adds: SizeAdd[] | undefined) => (adds ?? []).map((a) => `${a.qty} × ${a.size} +${usd(a.add)}`).join(', ');
