import type { ArtCtx } from './art';
import { aspectOf, hidden, nameOf, outside } from './art';
import { textSvg } from './text';
import type { El, Library, Look, View } from './types';
import { lum } from './svg';

/**
 * Print check for one view (the design's d2Issues, with each method's rules, licensed art rules and hidden layers):
 * each issue is red (must fix: it can't print), amber (should fix) or info. Pure.
 */
export type Issue = ['r' | 'w' | 'i', string];
export type CheckCtx = ArtCtx & { look: Look; itemColor: string; type: string; qty: number; rosterErrors?: number; vectorFee?: { amt: number; days: number } };

const POLY = ['poly', 'mesh', 'knit', 'vinyl', 'meshv', 'oxford'];
const MIN_CAP: Record<string, number> = { emb: 0.25, puff: 0.5, htv: 0.3, patch: 0.15, knit: 0.4, emboss: 0.2 };
const MAX_COLORS: Record<string, number> = { emb: 9, puff: 3, htv: 3, foil: 1, emboss: 1, laser: 1, patch: 12, knit: 6, screen: 8 };
const money = (n: number) => `$${n % 1 ? n.toFixed(2) : n}`;

export function viewIssues(v: View, all: El[], c: CheckCtx): Issue[] {
  const lib: Library = c.lib;
  const els = all.filter((e) => !hidden(e));
  const base = els.filter((e) => e.k !== 'tpl');
  const out: Issue[] = [];
  const M = lib.methods[c.look.meth];
  const k = c.look.meth;
  const dpiNeeded = M?.rules.dpi || 300;
  base.forEach((e) => {
    if (outside(v, e, c)) out.push(['r', `${nameOf(e, c)} goes outside the ${v.name.toLowerCase()} print area`]);
    if (e.k === 'img' && e.px) {
      const dpi = Math.round(e.px / (e.w * v.w));
      if (dpi < dpiNeeded * 0.75) out.push(['w', `${nameOf(e, c)}: ${dpi} dpi at this size (needs ${dpiNeeded}). Make it smaller or upload a bigger file.`]);
    }
    if (e.lib) {
      const l = lib.licensed.find((x) => x.id === e.lib);
      if (l && !/Auto|None/.test(l.approve)) out.push(['i', `${l.owner} approves designs with their art (${l.approve.toLowerCase()}).`]);
    }
  });
  if (M) {
    const fills = new Set<string>();
    base.forEach((e) => {
      if (e.k === 'text') {
        fills.add(e.fill || '#FFFFFF');
        if (e.stroke) fills.add(e.stroke);
        if (e.stroke && e.ol2) fills.add(e.ol2);
        if (e.sh) fills.add(e.sh);
      } else if (e.k === 'gfx') {
        fills.add(e.fill || '#FFFFFF');
        const g = lib.graphics.find((x) => x.id === e.g);
        if (e.two !== false && g?.s.includes('#c2')) fills.add(e.fill2 || '#DCBD7D');
      } else if (e.k === 'art') fills.add(`art${e.lib || e.a}`);
    });
    const nC = fills.size;
    const imgs = base.filter((e) => e.k === 'img');
    const minCap = MIN_CAP[k] ?? 0.11;
    base
      .filter((e) => e.k === 'text')
      .forEach((e) => {
        const t = textSvg(e, lib.fonts);
        const cap = e.w * v.w * (t.H / t.W) * t.cap;
        if (cap < minCap) out.push([k === 'emb' || k === 'puff' ? 'r' : 'w', `${nameOf(e, c)}: letters are ${cap.toFixed(2)} in tall, ${M.name.toLowerCase()} needs at least ${minCap} in.`]);
      });
    const maxC = MAX_COLORS[k];
    // Emboss and laser print no ink: their colors don't count (the notes below say so).
    if (maxC && nC > maxC && k !== 'emboss' && k !== 'laser') out.push(['w', `${nC} colors but ${M.name.toLowerCase()} allows ${maxC}${k === 'foil' ? ' (extra colors print as ink)' : ''}.`]);
    if (k === 'screen' && nC) out.push(['i', `${nC} spot ${nC > 1 ? 'colors' : 'color'}: one screen each ($25 setup per color, waived on reorders).`]);
    if ((k === 'emb' || k === 'puff' || k === 'patch' || k === 'knit') && imgs.length) out.push(['w', 'Photos and gradients can’t be stitched. Our digitizer converts them to solid thread colors.']);
    if ((k === 'emb' || k === 'puff') && base.some((e) => e.k === 'gfx' && /halftone|distress/.test(e.g ?? ''))) out.push(['w', 'Halftone dots and distress textures don’t stitch well. Use solid shapes.']);
    if (k === 'screen' && imgs.length) out.push(['i', 'Photos print as halftone dots.']);
    if (k === 'screen' && !v.wrap && lum(c.itemColor) < 0.2 && nC) out.push(['i', 'White underbase added under the ink on this dark color.']);
    if (k === 'sub') {
      if (!POLY.includes(c.look.mat)) out.push(['r', `Sublimation only works on polyester. Switch material to ${lib.materials.poly?.name ?? 'polyester'} or pick DTF.`]);
      if (!v.wrap && lum(c.itemColor) < 0.45) out.push(['r', 'Sublimation can’t print on dark colors: the ink is see-through. Pick a light color or DTF.']);
      if (!v.wrap && base.some((e) => e.k !== 'img' && /^#F{6}$/i.test(e.fill || (e.k === 'art' ? '' : '#FFFFFF')))) out.push(['w', 'White doesn’t print in sublimation. Those areas show the fabric color.']);
    }
    if (k === 'htv' && imgs.length) out.push(['r', 'Photos can’t be cut from vinyl. Use DTF for photos.']);
    if (k === 'emboss') out.push(['i', 'Colors are ignored: emboss is relief in the item’s own color.']);
    if (k === 'laser') {
      out.push(['i', 'Laser is one tone: colors show as the etched surface.']);
      if (imgs.length) out.push(['w', 'Photos are converted to line art for engraving.']);
    }
    if (k === 'puff' && /Headwear/.test(c.type) && base.some((e) => e.w * v.w * aspectOf(e, c) > 2.25)) out.push(['w', 'Puff is limited to 2.25 in tall on caps.']);
  }
  if (c.rosterErrors && /back/i.test(v.name)) out.push(['w', `Names & numbers: ${c.rosterErrors} roster ${c.rosterErrors > 1 ? 'problems' : 'problem'} to fix.`]);
  base
    .filter((e) => e.lib)
    .forEach((e) => {
      const l = lib.licensed.find((x) => x.id === e.lib);
      if (!l) {
        out.push(['r', `You don’t have access to ${nameOf(e, c)} any more. Remove it from the design.`]);
        return;
      }
      const R = l.rules ?? {};
      const wIn = e.w * v.w;
      if (R.types?.length && !R.types.includes(c.type)) out.push(['r', `${l.n} isn’t licensed for ${c.type.toLowerCase()}. Allowed: ${R.types.join(', ')}.`]);
      if (R.meths?.length && !R.meths.includes(k)) out.push(['r', `${l.owner} allows ${l.n} only with ${R.meths.map((m) => (lib.methods[m]?.name ?? m).toLowerCase()).join(' or ')}.`]);
      if (R.min && wIn < R.min - 0.01) out.push(['r', `${l.n} must be at least ${R.min} in wide (now ${wIn.toFixed(1)} in).`]);
      if (R.max && wIn > R.max + 0.01) out.push(['r', `${l.n} can be at most ${R.max} in wide (now ${wIn.toFixed(1)} in).`]);
      if (R.places?.length && !R.places.some((p) => v.name.toLowerCase().includes(p.toLowerCase()))) out.push(['r', `${l.n} may only go on: ${R.places.join(', ')}.`]);
      if (parseFloat(l.roy)) out.push(['i', `${l.roy} royalty for ${l.n} is added to the price.`]);
    });
  const nh = all.filter((e) => hidden(e) && e.k !== 'tpl').length;
  if (nh) out.push(['i', `${nh} hidden ${nh > 1 ? 'layers' : 'layer'} here won’t be printed.`]);
  if (c.vectorFee && out.some((x) => /dpi/.test(x[1]) && x[0] !== 'i')) out.push(['i', `Our art team can redraw a blurry logo as a vector: ${money(c.vectorFee.amt)} one-time, adds ${c.vectorFee.days} business day. Choose Get design help next to Add to order.`]);
  return out;
}
