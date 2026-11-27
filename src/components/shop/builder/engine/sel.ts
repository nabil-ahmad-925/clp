import { VJ_SPOTS, type Spot } from '../jacket/palette';
import type { BuilderDef, Opt, Patch, Sel, Val } from '../types';

/**
 * A builder's choices (the design's vjDefaults, bOpt, bVal, bRule, bdEnforce, bdOff, bdChenOK): the defaults, finding
 * options and values, which rules are on, and keeping the choices within the rules (a value another choice doesn't
 * allow is switched to the next one, with a message; chenille only where the rule allows). Pure.
 */
export const optOf = (T: BuilderDef, id: string): Opt | null => T.steps.flatMap((s) => s.opts).find((o) => o.id === id) ?? null;
export const valOf = (T: BuilderDef, id: string, v: unknown): Val | undefined => optOf(T, id)?.vals.find((x) => x.v === v);
export const ruleOf = (T: BuilderDef, k: string) => T.rules.find((r) => r.k === k && r.on);
/** The sizes it's made in (its sizes option's values, or the item's for a builder without one). */
export const sizesOf = (T: BuilderDef) => optOf(T, 'sizes')?.vals.map((v) => v.v) ?? T.sizes ?? [];
/** The item page's quantity key for an item without sizes. */
export const ONE_SIZE = 'Qty';
/** The kit's sizes when the item lists none (the design's d3Sizes for a jersey). */
const KIT_SIZES = ['YXS', 'YS', 'YM', 'YL', 'YXL', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

/**
 * The builder for one item: its sizes step offers the item's own sizes (an extra for a size the builder prices is
 * kept), so the builder's counts are the page's quantities and what the request may carry.
 */
export function forItem(T: BuilderDef, itemSizes: string[]): BuilderDef {
  if (T.model === 'kit') return { ...T, sizes: itemSizes.length ? itemSizes : KIT_SIZES };
  const t = structuredClone(T);
  const o = optOf(t, 'sizes');
  // A one-size item (a tent) counts under the item page's own one-size key.
  if (o && !itemSizes.length && !o.vals.length) o.vals = [{ v: ONE_SIZE, n: 'Quantity', p: 0 }];
  else if (o && itemSizes.length) o.vals = itemSizes.map((z) => o.vals.find((v) => v.v === z) ?? { v: z, n: z, p: 0 });
  return t;
}

const PATCHES: Record<string, Patch> = {
  lc: { src: 'lib', cat: 'L', val: 'A', kind: 'chen', felt: '#C9A24B', bord: '#F4F2EC' },
  rc: { src: 'none', cat: 'N', val: '23', kind: 'chen', felt: '#F4F2EC', bord: '#C9A24B' },
  ls: { src: 'none', cat: 'Y', val: '’27', kind: 'emb', felt: '#151515', bord: '#C9A24B' },
  rs: { src: 'none', cat: 'I', val: 'ball', kind: 'emb', felt: '#151515', bord: '#C9A24B' },
  bm: { src: 'none', cat: 'I', val: 'crest', kind: 'chen', felt: '#C9A24B', bord: '#F4F2EC' },
};

/** Every option's default, and for the jacket its default patches, no lining photos, no sizes yet. */
export function defaultsOf(T: BuilderDef): Sel {
  const s: Sel = {};
  for (const st of T.steps) for (const o of st.opts) if (['cards', 'swatch', 'text', 'font'].includes(o.t)) s[o.id] = o.def;
  if (T.model === 'jacket') Object.assign(s, { patches: structuredClone(PATCHES), linPh: [] });
  return Object.assign(s, { sizes: {}, roster: '', rmode: 'sizes', sample: false });
}

/** A saved draft on today's builder: unknown options dropped, values no longer offered back to their defaults. */
export function fitDraft(T: BuilderDef, saved: Sel | null): Sel {
  const s = defaultsOf(T);
  if (!saved) return s;
  for (const [k, v] of Object.entries(saved)) {
    const o = optOf(T, k);
    if (o && (o.t === 'cards' || o.t === 'swatch') && !o.vals.some((x) => x.v === v)) continue;
    if (o || ['patches', 'linPh', 'sizes', 'roster', 'rmode', 'mt', 'sample'].includes(k)) s[k] = structuredClone(v);
  }
  return s;
}

export const chenOK = (T: BuilderDef, sp: Spot) => !(ruleOf(T, 'chen') && !sp.chen);

/** Why a value isn't offered with the other choices ('' when it is). */
export function offReason(T: BuilderDef, s: Sel, id: string, v: string) {
  const r = T.rules.find((x) => x.on && x.k === 'only' && x.opt === id && x.val === v);
  if (r && r.when && !r.in?.includes(String(s[r.when]))) return `Only with ${r.in!.map((x) => valOf(T, r.when!, x)?.n ?? x).join(' or ')}`;
  return '';
}

/** The choices kept within the rules; the first change made, as a message ('' when none). */
export function enforce(T: BuilderDef, sel: Sel): { sel: Sel; msg: string } {
  const s = structuredClone(sel);
  let msg = '';
  for (const r of T.rules.filter((x) => x.on && x.k === 'only' && x.opt && x.when)) {
    if (s[r.opt!] === r.val && !r.in?.includes(String(s[r.when!]))) {
      const alt = optOf(T, r.opt!)?.vals.find((v) => v.v !== r.val);
      if (alt) {
        msg ||= `${valOf(T, r.opt!, r.val)?.n} isn’t offered on the ${valOf(T, r.when!, s[r.when!])?.n} style · switched to ${alt.n.toLowerCase()}`;
        s[r.opt!] = alt.v;
      }
    }
  }
  if (s.patches) for (const sp of VJ_SPOTS) if (s.patches[sp.k]?.kind === 'chen' && !chenOK(T, sp)) s.patches[sp.k].kind = 'emb';
  return { sel: s, msg };
}

/** Patches in use (the back arch counts as one), and the most allowed. */
export function patchCount(T: BuilderDef, s: Sel) {
  const n = VJ_SPOTS.filter((x) => s.patches?.[x.k] && s.patches[x.k].src !== 'none').length;
  const arch = String(s.backText ?? '').trim() && T.steps.some((st) => st.id === 'letter') ? 1 : 0;
  return { n: n + arch, max: ruleOf(T, 'max')?.n ?? Infinity };
}
