import type { WsItem } from './wholesale';

/**
 * What CLP's product editor adds to a Wholesale item (clp-api shared/product-details.mjs, product-variants.mjs,
 * product-relations.mjs), and how the pages read it. Pure, so it's checked without a browser.
 */
export type WsFile = { id: string; name: string; kind: string; url: string };
export type WsOption = { id: string; name: string; type: 'dropdown' | 'text' | 'number' | 'checkbox' | 'date'; values: string[]; price: number; required: boolean };
export type WsItemFields = import('./wsKinds').WsKindFields & {
  /** catalog: in categories only · search: found by search only · kit: reached only from a kit it's part of. None: both. */
  vis?: 'catalog' | 'search' | 'kit';
  condition?: 'damaged' | 'refurbished' | 'used';
  conditionNote?: string;
  /** partners: guests ask for a quote · quote: everyone does. The price is 0 here then. */
  priceShow?: 'partners' | 'quote';
  /** The brand's retail price (always above ours). */
  compareAt?: number;
  tags?: string[];
  specs?: { label: string; value: string }[];
  photoAlt?: Record<string, string>;
  photoRoles?: Partial<Record<'small' | 'thumb' | 'swatch' | 'hover', string>>;
  /** Downloads: everyone's, and a signed-in partner's own (content/wsPrices.ts). */
  files?: WsFile[];
  /** Its size chart: the garment's measurements per size (content/wsSizeChart.ts). None: no chart. */
  sizeChart?: import('./wsSizeChart').SizeChart;
  variantOff?: string[];
  variantPrice?: Record<string, number>;
  /** CLP's quantity breaks for it: [from quantity, price factor] past the list price (content/qtyBreaks.ts). */
  breaks?: [number, number][];
  options?: WsOption[];
  upsells?: string[];
  kit?: string[];
  alts?: string[];
  likePins?: string[];
  likeHide?: string[];
  compare?: boolean;
  relMax?: number;
  relHideOut?: boolean;
};

export const CONDITION_WORDS = { damaged: 'Damaged', refurbished: 'Refurbished', used: 'Used' } as const;
/** Its price isn't shown to whoever is looking. */
export const priceHidden = (i: WsItem) => Boolean(i.priceShow) && !i.price;
export const hiddenPriceWords = (i: WsItem): [string, string] => (i.priceShow === 'partners' ? ['Partner pricing', 'request a quote'] : ['Request a Quote', 'price on request']);

/** Listed on the catalog: by category, or (searching) by words. */
export const isListed = (i: WsItem, searching: boolean) => i.vis !== 'kit' && (searching ? i.vis !== 'catalog' : i.vis !== 'search');

const variant = (i: WsItem, color: string, size: string) => `${i.colors.length ? color : ''}|${i.sizes.length ? size : ''}`.toUpperCase();
const find = <T,>(map: Record<string, T> | undefined, key: string) => Object.entries(map ?? {}).find(([k]) => k.toUpperCase() === key)?.[1];
/** A combination CLP doesn't offer. */
export const isOff = (i: WsItem, color: string, size: string) => Boolean(i.variantOff?.some((k) => k.toUpperCase() === variant(i, color, size)));
/** How much more (or less) a variant costs than the item's list price. */
export function variantExtra(i: WsItem, color: string, size: string) {
  const own = find(i.variantPrice, variant(i, color, size));
  return own ? Math.round((own - (i.listPrice ?? i.price)) * 100) / 100 : 0;
}
/** "+$2.00" on a size, or '' at the item's price. */
export const extraWords = (n: number) => (n ? `${n < 0 ? '−' : '+'}$${Math.abs(n).toFixed(2)}` : '');

export type Answers = Record<string, string>;
const answered = (o: WsOption, a: Answers) => Boolean((a[o.id] ?? '').trim());
/** The first option that must be answered and isn't ('' = none). */
export const optionMissing = (i: WsItem, a: Answers) => i.options?.find((o) => o.required && !answered(o, a))?.name ?? '';
/** The options' price per piece, and what they say for the request. */
export const optionsPrice = (i: WsItem, a: Answers) => (i.options ?? []).filter((o) => answered(o, a)).reduce((n, o) => n + o.price, 0);
export const optionsText = (i: WsItem, a: Answers) => (i.options ?? []).filter((o) => answered(o, a)).map((o) => (o.type === 'checkbox' ? o.name : `${o.name}: ${a[o.id]!.trim()}`)).join(' · ');
/** What the variants picked and the options add to an order, in all. */
export function extrasOf(i: WsItem, color: string, qty: Record<string, string>, a: Answers) {
  const pieces = Object.entries(qty).map(([z, n]) => [z, Number(n) || 0] as const);
  const total = pieces.reduce((n, [, x]) => n + x, 0);
  return pieces.reduce((n, [z, x]) => n + x * variantExtra(i, color, z === 'Qty' ? '' : z), 0) + total * optionsPrice(i, a);
}

/** A photo's alt text: CLP's, else the item's name. */
export const altOf = (i: WsItem, url: string, fallback: string) => i.photoAlt?.[url] || `${i.name}, ${fallback}`;
