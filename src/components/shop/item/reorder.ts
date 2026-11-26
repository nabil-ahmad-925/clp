import type { BulkRequest } from '@/content/bulk';
import { colorsOf, firstLoc, type WsAsset, type WsItem } from '@/content/wholesale';
import { LOGO_COLORS, TF0, emptyDesign, locsOf, type WsDesign } from '../wsDesign';
import type { Placement } from './placements';

/**
 * A past order back on its item's page (the design's Reorder and "Same art as order"): each print spot with its logo,
 * size, one-color print, text and names, the sizes and quantities, and the item color. Pure.
 *
 * A logo comes back from its file when the order kept one (an upload: added to this browser's uploads, already approved
 * with that order), else from the brand kit by its name. A spot this item no longer has is left out.
 */
const SIZE_S: Record<string, number> = { Small: 62, Medium: 80, Large: 100 };

/** A short stable id for an order's uploaded logo (the same file is one upload, however often it's reordered). */
const idOf = (url: string) => {
  let h = 0;
  for (let i = 0; i < url.length; i++) h = (h * 31 + url.charCodeAt(i)) | 0;
  return `ro${(h >>> 0).toString(36)}`;
};

export type FromOrder = { design: WsDesign; ups: WsAsset[]; qty: Record<string, string>; color: string; spots: number; art: string[] };

export function designFromOrder(item: WsItem, r: BulkRequest, assets: WsAsset[]): FromOrder {
  const sent = (r.design ?? null) as { base?: string; logo?: string; placements?: Placement[] } | null;
  const ups: WsAsset[] = [];
  const logoId = (name: string, url: string) => {
    if (url) {
      const had = assets.find((a) => a.src === url) ?? ups.find((a) => a.src === url);
      if (had) return had.id;
      const up: WsAsset = { id: idOf(url), name: (name || 'Logo').slice(0, 16), kind: 'img', src: url, status: 'ok' };
      ups.push(up);
      return up.id;
    }
    return name ? (assets.find((a) => a.name === name)?.id ?? '') : '';
  };
  const locs = locsOf(item);
  const design: WsDesign = { ...emptyDesign(firstLoc(item), ''), lcol: {} };
  const placed = (sent?.placements ?? []).filter((p) => locs.includes(p.spot));
  for (const p of placed) {
    const id = logoId(p.art, p.logo);
    if (id) {
      design.art[p.spot] = id;
      design.tf[p.spot] = { ...TF0, s: SIZE_S[p.size] ?? 100 };
      const hex = LOGO_COLORS.find(([, n]) => n === p.color)?.[0];
      if (hex) design.lcol![p.spot] = hex;
    }
    if (p.text) design.txts[p.spot] = p.text;
    if (p.names) design.ros[p.spot] = true;
  }
  // An order from before print spots were kept: its one logo, on the item's first spot.
  if (!placed.length && sent?.logo) {
    const id = logoId('', sent.logo);
    if (id) design.art[firstLoc(item)] = id;
  }
  const sizes = item.sizes.length ? item.sizes : ['Qty'];
  const qty: Record<string, string> = sizes.length === 1 && sizes[0] === 'Qty' ? { Qty: String(r.qty) } : Object.fromEntries(r.styles.filter((s) => sizes.includes(s.name) && s.qty > 0).map((s) => [s.name, String(s.qty)]));
  const color = colorsOf(item).find(([c]) => c.toUpperCase() === (sent?.base ?? '').toUpperCase())?.[0] ?? '';
  const art = [...new Set(placed.map((p) => p.art).filter(Boolean))];
  return { design, ups, qty, color, spots: Object.keys(design.art).length, art };
}
