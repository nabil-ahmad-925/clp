import { partnerCall, type PartnerUser } from './partnerSession';
import type { WsCatalog, WsItem, WsShares } from './wholesale';

/**
 * A signed-in partner's own Wholesale prices (clp-api shared/partner-prices.mjs): their package's and deals' price per
 * item, worked out by the API. Guests and members see the list prices.
 */
export type WsWhy = { name: string; applies: string };
export type WsPrices = { shares: WsShares; prices: Record<string, { list: number; price: number; why: WsWhy | null }> };

/** The API prices this many at a time. */
const CHUNK = 50;

/** Who has their own prices: a partner or their teammate. */
export const hasOwnPrices = (u: PartnerUser | null) => ['owner', 'team'].includes(u?.access?.kind ?? '');

export async function loadMyPrices(ids: string[]): Promise<WsPrices | null> {
  const prices: WsPrices['prices'] = {};
  let shares: WsShares | null = null;
  for (let i = 0; i < ids.length; i += CHUNK) {
    const r = await partnerCall<{ terms: { shares: WsShares }; prices: WsPrices['prices'] }>(`/my/partner/wholesale/prices?${new URLSearchParams({ ids: ids.slice(i, i + CHUNK).join(',') })}`);
    shares = r.terms.shares;
    Object.assign(prices, r.prices);
  }
  return shares && { shares, prices };
}

/** The item at their price; `listPrice` and `why` only when it's lower than everyone's. */
const pricedItem = (item: WsItem, p?: WsPrices['prices'][string]): WsItem => (p?.why && p.price < item.price ? { ...item, price: p.price, listPrice: item.price, why: p.why } : item);

/** The catalog at their prices and shares (none read: as everyone sees it). */
export const pricedCatalog = (c: WsCatalog, mine: WsPrices | null): WsCatalog => (mine ? { ...c, items: c.items.map((i) => pricedItem(i, mine.prices[i.id])), shares: { ...c.shares, ...mine.shares } } : c);
