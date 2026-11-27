import { VJ_SPOTS } from '../jacket/palette';
import type { BuilderDef, Sel } from '../types';
import { optOf, sizesOf } from './sel';
import { qtyOf, sizeCounts } from './sizes';

/**
 * A builder's price (the design's bdPrice): the item's one-piece price plus every chosen value's price change, each
 * patch by its style and size, the larger sizes' extra per piece, a $95 sample, and one-time artwork (patch digitizing
 * per uploaded patch, photo prep per lining photo, from CLP's artwork fees). Pure.
 */
export const SAMPLE = 95;
/** A sample first: a jacket $95, a kit $45 (the design's sample prices). */
export const sampleOf = (model: string | null) => (model === 'kit' ? 45 : SAMPLE);
export const ART = { patch: { n: 'Patch digitizing', amt: 35, days: 1 }, photo: { n: 'Photo prep', amt: 15, days: 0 } };
/** X: per-player extras on top of each × q (the kit's back names and keeper kits). */
export type BPrice = { base: number; L: [string, number][]; each: number; q: number; X: [string, number][]; up: number; smp: number; total: number; art: { n: string; amt: number }[]; artT: number; grand: number };

export function priceOf(T: BuilderDef, s: Sel, basePrice: number): BPrice {
  const L: [string, number][] = [];
  let each = basePrice;
  const add = (n: string, p: number) => {
    if (!p) return;
    L.push([n, p]);
    each += p;
  };
  for (const st of T.steps)
    for (const o of st.opts) {
      if (o.t === 'cards' || o.t === 'swatch') {
        const v = o.vals.find((x) => x.v === s[o.id]);
        if (v) add((o.t === 'swatch' ? `${o.n} · ` : '') + v.n, v.p);
      } else if (o.t === 'text') {
        if (String(s[o.id] ?? '').trim() && o.vals[0]) add(o.vals[0].n, o.vals[0].p);
      } else if (o.t === 'upload') {
        if (((s[o.id] as string[]) ?? []).length && o.vals[0]) add(o.vals[0].n, o.vals[0].p);
      } else if (o.t === 'patch') {
        for (const sp of VJ_SPOTS) {
          const p = s.patches?.[sp.k];
          if (!p || p.src === 'none') continue;
          const key = sp.big ? (p.kind === 'emb' ? 'embBig' : 'chenBig') : p.kind;
          const v = o.vals.find((x) => x.v === key);
          if (!v) continue;
          L.push([`${sp.sh} · ${v.n.toLowerCase()}`, v.p]);
          each += v.p;
        }
      }
    }
  const sizes = sizesOf(T);
  const counts = sizeCounts(s, sizes);
  const so = optOf(T, 'sizes');
  let up = 0;
  for (const [z, n] of Object.entries(counts)) up += n * (so?.vals.find((x) => x.v === z)?.p ?? 0);
  const q = qtyOf(s, sizes);
  const smp = s.sample ? SAMPLE : 0;
  const total = each * q + up + smp;
  const art: BPrice['art'] = [];
  const custom = VJ_SPOTS.filter((x) => s.patches?.[x.k]?.src === 'up').length;
  if (custom) art.push({ n: `${ART.patch.n} · ${custom} custom patch${custom > 1 ? 'es' : ''}`, amt: ART.patch.amt * custom });
  const photos = (s.linPh ?? []).length;
  if (photos) art.push({ n: `${ART.photo.n} · ${photos} lining photo${photos > 1 ? 's' : ''}`, amt: ART.photo.amt * photos });
  const artT = art.reduce((a, x) => a + x.amt, 0);
  return { base: basePrice, L, each, q, X: [], up, smp, total, art, artT, grand: total + artT };
}
