import { partnerCall, type PartnerUser } from './partnerSession';
import type { WsCatalog, WsItem, WsShares } from './wholesale';
import type { WsFile } from './wsItemFields';

/**
 * A signed-in partner's own Wholesale prices (clp-api shared/partner-prices.mjs): their package's and deals' price per
 * item, worked out by the API. Guests and members see the list prices.
 */
export type WsWhy = { name: string; applies: string };
/** A partners-only item's other amounts (the public catalog has none of them). */
type WsOpen = { compareAt?: number; variantPrice: Record<string, number>; options: Record<string, number> };
export type WsPrices = { shares: WsShares; prices: Record<string, { list: number; price: number; why: WsWhy | null; open?: WsOpen }>; /** The downloads only partners get. */ files: Record<string, WsFile[]> };

/** The API prices this many at a time. */
const CHUNK = 50;

/** Who has their own prices: a partner or their teammate. */
export const hasOwnPrices = (u: PartnerUser | null) => ['owner', 'team'].includes(u?.access?.kind ?? '');

export async function loadMyPrices(ids: string[]): Promise<WsPrices | null> {
  const prices: WsPrices['prices'] = {};
  const files: WsPrices['files'] = {};
  let shares: WsShares | null = null;
  for (let i = 0; i < ids.length; i += CHUNK) {
    const r = await partnerCall<{ terms: { shares: WsShares }; prices: WsPrices['prices']; files?: WsPrices['files'] }>(`/my/partner/wholesale/prices?${new URLSearchParams({ ids: ids.slice(i, i + CHUNK).join(',') })}`);
    shares = r.terms.shares;
    Object.assign(prices, r.prices);
    Object.assign(files, r.files ?? {});
  }
  return shares && { shares, prices, files };
}

const opened = (item: WsItem, o: WsOpen): WsItem => ({ ...item, compareAt: o.compareAt, variantPrice: o.variantPrice, options: item.options?.map((x) => ({ ...x, price: o.options[x.id] ?? x.price })) });

/**
 * The item at their price, `listPrice` and `why` only when it's lower than everyone's. A partners-only price shows now;
 * their own downloads come with it.
 */
function pricedItem(item: WsItem, p?: WsPrices['prices'][string], files?: WsFile[]): WsItem {
  const own = files?.length ? { ...item, files: [...(item.files ?? []), ...files] } : item;
  if (!p) return own;
  const open = item.priceShow === 'partners' ? { ...(p.open ? opened(own, p.open) : own), price: p.list, priceShow: undefined } : own;
  return p.why && p.price < open.price ? { ...open, price: p.price, listPrice: open.price, why: p.why } : open;
}

/** The catalog at their prices and shares (none read: as everyone sees it). */
export const pricedCatalog = (c: WsCatalog, mine: WsPrices | null): WsCatalog => (mine ? { ...c, items: c.items.map((i) => pricedItem(i, mine.prices[i.id], mine.files?.[i.id])), shares: { ...c.shares, ...mine.shares } } : c);
