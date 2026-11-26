import { shopHref } from './storefront';
import type { WsItem } from './wholesale';

/** One row of items under an item's page: title, line, items, its "see all" label and link. */
export type RelatedRow = [title: string, sub: string, items: WsItem[], allLabel: string, allHref: string];

const orderable = (x: WsItem) => !x.back && (x.stock === 'mto' || x.avail > 0);
/** The items of some ids, in their order. */
const named = (ids: string[] | undefined, all: WsItem[]) => (ids ?? []).map((id) => all.find((x) => x.id === id)).filter((x): x is WsItem => Boolean(x));

/**
 * The rows under an item: "Add to your kit" and "You may also like" (CLP's picks), "Often ordered together" (CLP's
 * picks, shown both ways, or none picked: items from other categories) and "More like this" (the same category, the
 * ones CLP pinned first, never the ones it took off). What's out of stock is left out unless CLP keeps it.
 */
export function relatedRows(item: WsItem, all: WsItem[]): RelatedRow[] {
  const shown = (x: WsItem) => item.relHideOut === false || orderable(x);
  const others = all.filter((x) => x.id !== item.id && x.vis !== 'kit');
  const max = item.relMax ?? 8;
  const picked = named(item.related, others);
  const together = picked.length ? picked.filter(shown).slice(0, max) : others.filter((x) => x.cat !== item.cat && shown(x)).slice(0, 4);
  const pins = named(item.likePins, others);
  const same = others.filter((x) => x.cat === item.cat && !picked.includes(x) && !pins.includes(x) && !item.likeHide?.includes(x.id) && shown(x));
  const like = [...pins.filter(shown), ...same].slice(0, 4);
  const rows: RelatedRow[] = [
    ['Add to Your Kit', 'Goes with it', named(item.kit, all).filter(shown).slice(0, max), 'Shop all', shopHref({ view: 'bulk' })],
    ['You May Also Like', 'Step up to these', named(item.upsells, others).filter(shown).slice(0, max), `See all ${item.cat.toLowerCase()}`, shopHref({ view: 'bulk', wcat: item.cat })],
    ['Often Ordered Together', picked.length ? 'Picked by CLP to go with this item' : 'Teams that order this usually add these', together, 'Shop all', shopHref({ view: 'bulk' })],
    ['More Like This', `Similar ${item.cat.toLowerCase()} from our brands and makers`, like.length ? like : others.filter(shown).slice(4, 8), `See all ${item.cat.toLowerCase()}`, shopHref({ view: 'bulk', wcat: item.cat })],
  ];
  return rows.filter(([, , list]) => list.length);
}

/** "Compare similar options": CLP's alternatives, then the same kind in its category (none when CLP turned it off). */
export function compareWith(item: WsItem, all: WsItem[]): WsItem[] {
  if (item.compare === false) return [];
  const others = all.filter((x) => x.id !== item.id && x.vis !== 'kit');
  const alts = named(item.alts, others);
  const same = others.filter((x) => x.cat === item.cat && x.shape === item.shape && !alts.includes(x) && !item.likeHide?.includes(x.id));
  return [...alts, ...same].slice(0, 4);
}

/**
 * "Suggest a similar in-stock item" (Programs & pricing's back-order rule): for a back-ordered item, one item a team can
 * order now. CLP's alternatives and related picks first, then the same category (the same garment shape first), closest in price.
 * Made-to-order items count as orderable. None when nothing fits.
 */
export function similarInStock(item: WsItem, all: WsItem[]): WsItem | null {
  const ready = (x: WsItem) => x.id !== item.id && x.vis !== 'kit' && orderable(x);
  const picked = [...(item.alts ?? []), ...(item.related ?? [])].map((id) => all.find((x) => x.id === id)).find((x): x is WsItem => Boolean(x && ready(x)));
  if (picked) return picked;
  const near = (x: WsItem) => Math.abs(x.price - item.price);
  const same = all.filter((x) => ready(x) && x.cat === item.cat).sort((a, b) => Number(b.shape === item.shape) - Number(a.shape === item.shape) || near(a) - near(b));
  return same[0] ?? null;
}
