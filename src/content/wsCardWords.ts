import { SRC, type WsItem, type WsSource } from './wholesale';

/**
 * How the Wholesale cards and Quick Look say an item (the Nov 24 design): who it comes from, whether it's in stock, when
 * it ships, and the one "All Sources" filter (where it comes from, or how it's stocked). Only what the catalog knows.
 * Pure.
 */

/** "Nike · name brand", "CLP Direct · made to your specs", "Distributor partner · in stock". */
export function sourceLine(i: WsItem) {
  if (i.src === 'brand') return `${i.brand || 'Name brand'} · name brand`;
  if (i.src === 'direct') return 'CLP Direct · made to your specs';
  return i.stock === 'in' && !i.back ? 'Distributor partner · in stock' : 'Distributor partner';
}
/** In stock, made to order or back-ordered. */
export const availWord = (i: WsItem) => (i.back ? 'Back-ordered' : i.stock === 'in' ? 'In stock' : 'Made to order');
/** Its dot's colour beside those words. */
export const availDot = (i: WsItem) => (i.back ? '#B03A2E' : i.stock === 'in' ? '#1E7A45' : '#C9A44C');
/** "YS–3XL", one size, or ''. */
export const sizeRange = (i: WsItem) => (i.sizes.length > 1 ? `${i.sizes[0]}–${i.sizes[i.sizes.length - 1]}` : (i.sizes[0] ?? ''));

/** How it's stocked, as the Sources filter picks it. */
export type WsStock = 'in' | 'mto' | 'back';
export const stockPass = (i: WsItem, v: string) => (v === 'back' ? Boolean(i.back) : v === 'in' ? i.stock === 'in' && !i.back : v === 'mto' ? i.stock === 'mto' && !i.back : true);

/** "All Sources": where it comes from, then how it's stocked. A choice is "src:brand" or "stock:in". */
export const SOURCE_OPTIONS: [string, string][] = [
  ...(Object.keys(SRC) as WsSource[]).map((k): [string, string] => [`src:${k}`, SRC[k]]),
  ['stock:in', 'In stock, ships fast'],
  ['stock:mto', 'Made to order'],
  ['stock:back', 'Back-ordered'],
];
/** The filter's choice from the address (src wins when an older link has both). */
export const sourceValue = (src: string, stock: string) => (src ? `src:${src}` : stock ? `stock:${stock}` : '');
/** A choice as the address keeps it. */
export const sourceKeys = (v: string) => ({ src: v.startsWith('src:') ? v.slice(4) : '', stock: v.startsWith('stock:') ? v.slice(6) : '' });
