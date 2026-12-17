import type { HdPrices } from '@/content/albums';

/** One way to pay for some HD photos: what it is, what it costs, and whether it's simply per photo (no package). */
export type HdOffer = { label: string; total: number; plain?: boolean };

/** Per photo at the tier of that many: 1–2, 3–9, 10 or more (the photographer's three prices). */
export function tierTotal(n: number, tiers: number[]) {
  if (n <= 0) return 0;
  const each = n <= 2 ? tiers[0] : n <= 9 ? tiers[1] : tiers[2];
  return n * (each ?? tiers[0] ?? 0);
}

/**
 * The best price for `n` picked photos (the design's "Best price picked for you"): per photo by quantity; packs of any 5
 * with the rest per photo; or, when the picks are every photo of one search (`allOfSearch`), All My Photos. A tie keeps
 * the simpler offer (the first).
 */
export function bestHdPrice(n: number, prices: HdPrices, allOfSearch = false): HdOffer {
  const offers: HdOffer[] = [{ label: `${n} HD ${n === 1 ? 'photo' : 'photos'}`, total: tierTotal(n, prices.tiers), plain: true }];
  if (prices.any5 !== null && n >= 5) {
    const packs = Math.floor(n / 5);
    const rest = n - packs * 5;
    offers.push({ label: `${packs === 1 ? 'Any 5 photos' : `${packs} × any 5 photos`}${rest ? ` + ${rest} more` : ''}`, total: packs * prices.any5 + tierTotal(rest, prices.tiers) });
  }
  if (prices.allMine !== null && allOfSearch && n > 1) offers.push({ label: `All ${n} of your photos`, total: prices.allMine });
  return offers.reduce((best, o) => (o.total < best.total ? o : best));
}

/** "$9 each · 3+ $7 · 10+ $5 · any 5 for $35" (the design's price line). */
export function priceLine(prices: HdPrices) {
  const [a, b, c] = prices.tiers;
  return [`$${a} each`, `3+ $${b}`, `10+ $${c}`, ...(prices.any5 !== null ? [`any 5 for $${prices.any5}`] : [])].join(' · ');
}
