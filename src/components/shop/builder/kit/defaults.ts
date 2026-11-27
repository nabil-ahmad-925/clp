import { optOf } from '../engine/sel';
import type { BuilderDef, Sel } from '../types';
import { KIT_GK0, KIT_GKWAYS, KIT_WAYS, zonesOf } from './colors';
import type { Player } from './kitJersey';

/**
 * The soccer kit's choices (the design's kitDefaults, kSpOn): every option's default with the club colorway, the
 * keeper's colors, no crest file, no sponsors and an empty roster; a saved draft fitted to today's builder. Pure (the
 * admin's preview uses it too).
 */
/** Parts the kit keeps besides its options (clp-api shared/builder-doc.mjs keeps the same). */
const KIT_EXTRA = ['cols', 'way', 'gkCols', 'gkWay', 'crestA', 'crestUp', 'spFm', 'spSm', 'spFup', 'spSup', 'jartUp', 'ros', 'kp', 'sample'];
export const kitOn = (T: BuilderDef, id: string) => Boolean(optOf(T, id));
const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '');

export function kitDefaults(T: BuilderDef): Sel {
  const s: Sel = {};
  for (const st of T.steps) for (const o of st.opts) if (['cards', 'swatch', 'font', 'logo', 'text'].includes(o.t)) s[o.id] = o.t === 'text' ? o.def || '' : o.def;
  return Object.assign(s, { cols: { ...KIT_WAYS[0][1] }, way: 0, gkCols: { ...KIT_GK0 }, gkWay: 0, crestA: '', crestUp: '', spFm: 'none', spSm: 'none', spFup: '', spSup: '', jartUp: '', ros: [], kp: 0, sample: false });
}

const cleanRow = (x: unknown): Player & { sz: string } => {
  const r = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  return { nm: str(r.nm, 20), no: str(String(r.no ?? ''), 3), sz: str(r.sz, 6), gk: r.gk === true };
};

/** A saved draft on today's kit builder: unknown options dropped, values no longer offered back to their defaults. */
export function kitFit(T: BuilderDef, saved: Sel | null): Sel {
  const s = kitDefaults(T);
  if (!saved) return s;
  for (const [k, v] of Object.entries(saved)) {
    const o = optOf(T, k);
    if (o && (o.t === 'cards' || o.t === 'swatch') && !o.vals.some((x) => x.v === v)) continue;
    if (o && o.t !== 'roster' && o.t !== 'zones') s[k] = typeof v === 'string' ? v : s[k];
    else if (KIT_EXTRA.includes(k)) s[k] = structuredClone(v);
  }
  s.cols = zonesOf(s.cols, KIT_WAYS[0][1]);
  s.gkCols = zonesOf(s.gkCols, KIT_GK0);
  s.ros = (Array.isArray(s.ros) ? s.ros : []).slice(0, 300).map(cleanRow);
  for (const k of ['way', 'gkWay', 'kp']) s[k] = Number.isInteger(s[k]) ? s[k] : 0;
  if (Number(s.way) >= KIT_WAYS.length) s.way = -1;
  if (Number(s.gkWay) >= KIT_GKWAYS.length) s.gkWay = -1;
  for (const k of ['crestA', 'crestUp', 'spFup', 'spSup', 'jartUp']) s[k] = str(s[k], 700);
  for (const k of ['spFm', 'spSm']) s[k] = ['none', 'text', 'up'].includes(String(s[k])) ? s[k] : 'none';
  s.sample = s.sample === true;
  return s;
}

/** A sponsor that's in: its words, or its uploaded logo. */
export const sponsorOn = (s: Sel, k: 'spF' | 'spS') => (s[`${k}m`] === 'text' ? Boolean(str(s[k]).trim()) : s[`${k}m`] === 'up' ? Boolean(s[`${k}up`]) : false);

