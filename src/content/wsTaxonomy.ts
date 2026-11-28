import type { WsItem } from './wholesale';

/**
 * What CLP's Categories and Brands pages add to the Wholesale catalog (clp-api src/wholesale.mjs): sports, who it's for,
 * collections, where a category's old links go, and how the cards look. An API from before them has none. Pure.
 */
export type WsTag = { id: string; name: string };
export type WsCollection = { id: string; name: string; slug: string; channels: string[]; /** Its live items, in its order. */ items: string[] };
export type WsDisplay = { tile: 'white' | 'warm'; hover: 'second' | 'back' | 'none'; tag: boolean; min: boolean; stock: boolean; price: boolean; logo: boolean };
/** A product taken off the site for good (Supplier Updates › Remove & Redirect) → the product or category its address goes to now ({} = nowhere). */
export type WsGone = Record<string, { item?: string; cat?: string }>;
export type WsTaxonomy = { sports?: WsTag[]; uses?: WsTag[]; collections?: WsCollection[]; links?: Record<string, string>; gone?: WsGone; display?: WsDisplay };
export const DEFAULT_DISPLAY: WsDisplay = { tile: 'warm', hover: 'none', tag: true, min: true, stock: true, price: true, logo: true };

/** A category as it's called now (an old link's is followed to where it went). */
export const categoryNow = (c: WsTaxonomy | null, name: string) => c?.links?.[name] ?? name;
/** Where a removed product's old address goes now: the product or category CLP chose, else null (it's just gone). */
export function goneTarget(c: WsTaxonomy | null, id: string): { item: string } | { wcat: string } | null {
  const to = c?.gone?.[id];
  if (to?.item && to.item !== id) return { item: to.item };
  return to?.cat ? { wcat: to.cat } : null;
}
/** The collections shown on Wholesale. */
export const shownCollections = (c: WsTaxonomy | null) => (c?.collections ?? []).filter((x) => x.channels.includes('wholesale'));
export const collectionOf = (c: WsTaxonomy | null, slug: string) => (slug ? shownCollections(c).find((x) => x.slug === slug) : undefined);

export type WsTagFilters = { sport: string; use: string; coll: string };
export const passTags = (c: WsTaxonomy | null, f: WsTagFilters, i: WsItem) =>
  (!f.sport || Boolean(i.sports?.includes(f.sport))) && (!f.use || Boolean(i.uses?.includes(f.use))) && (!f.coll || Boolean(collectionOf(c, f.coll)?.items.includes(i.id)));
/** Recommended inside a collection is the collection's own order. */
export function inCollectionOrder(c: WsTaxonomy | null, slug: string, items: WsItem[]) {
  const col = collectionOf(c, slug);
  if (!col) return items;
  const at = new Map(col.items.map((id, n) => [id, n]));
  return [...items].sort((a, b) => (at.get(a.id) ?? 1e6) - (at.get(b.id) ?? 1e6));
}
/** An item's sports in words, so the search finds them. */
export const sportWords = (c: WsTaxonomy | null, i: WsItem) => (c?.sports ?? []).filter((s) => i.sports?.includes(s.id)).map((s) => s.name).join(' ');
/** The photo a card shows while it's hovered: the one CLP picked, else by the shop's display. */
export const hoverPhoto = (i: WsItem, d: WsDisplay) => i.photoRoles?.hover || (d.hover === 'second' ? i.photos[1] : d.hover === 'back' ? i.backPhoto : undefined);
