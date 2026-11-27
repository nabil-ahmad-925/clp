import type { WsItem } from '@/content/wholesale';
import { tierOf } from '@/content/wholesale';
import { sampleOf, type BPrice } from '../engine/price';
import { optOf, valOf } from '../engine/sel';
import type { BuilderDef, BUpload, Sel } from '../types';
import { kitOn, sponsorOn } from './defaults';
import { rosterOf } from './kitSvg';

/**
 * The soccer kit's price (the design's kitPrice): per kit at the item's quantity break for the roster's size, plus
 * each choice, back names and keeper kits per player, a sample first, and sublimation file prep (CLP's artwork fee)
 * per uploaded file. Pure.
 */
export const FILE_PREP = { n: 'Sublimation file prep', amt: 20 };
const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** The files they uploaded for it (each gets sublimation file prep). */
export function kitFiles(s: Sel, ups: BUpload[]) {
  const L: [string, unknown][] = [];
  if (s.crest === 'up') L.push(['crest', s.crestUp]);
  if (s.spFm === 'up') L.push(['front sponsor', s.spFup]);
  if (s.spSm === 'up') L.push(['sleeve sponsor', s.spSup]);
  if (s.jmode === 'up') L.push(['jersey artwork', s.jartUp]);
  return L.filter(([, id]) => ups.some((u) => u.id === id)).map(([n]) => n);
}

export function kitPrice(T: BuilderDef, s: Sel, item: WsItem, ups: BUpload[]): BPrice {
  const R = rosterOf(s);
  const q = R.length;
  const base = Math.round(item.price * tierOf(item, Math.max(q, item.min || 1)) * 100) / 100;
  const L: [string, number][] = [];
  let each = base;
  const add = (n: string, p: number) => p && (L.push([n, p]), (each += p));
  const card = (id: string) => {
    const v = valOf(T, id, s[id]);
    if (v) add(v.n, v.p);
  };
  ['cut', 'slv', 'fit'].forEach(card);
  if (s.jmode !== 'up') card('tpl');
  ['neck', 'shorts', 'pocket', 'socks', 'grip', 'nnFront', 'nnShorts'].forEach(card);
  const text = (id: string, on: boolean) => {
    const o = optOf(T, id);
    if (o && on && o.vals[0]) add(o.vals[0].n, o.vals[0].p);
  };
  text('spF', sponsorOn(s, 'spF'));
  text('spS', sponsorOn(s, 'spS'));
  text('neckTxt', Boolean(str(s.neckTxt).trim()));
  const X: [string, number][] = [];
  const nmN = s.nnName === '1' && kitOn(T, 'nnName') ? R.filter((x) => String(x.nm ?? '').trim()).length : 0;
  const nmP = valOf(T, 'nnName', '1')?.p ?? 0;
  if (nmN && nmP) X.push([`Back names × ${nmN}`, nmN * nmP]);
  const gkN = s.gk === '1' && kitOn(T, 'gk') ? R.filter((x) => x.gk).length : 0;
  const gkP = valOf(T, 'gk', '1')?.p ?? 0;
  if (gkN && gkP) X.push([`Goalkeeper kits × ${gkN}`, gkN * gkP]);
  const smp = s.sample ? sampleOf('kit') : 0;
  const total = each * q + X.reduce((a, x) => a + x[1], 0) + smp;
  const art = kitFiles(s, ups).map((n) => ({ n: `${FILE_PREP.n} · ${n}`, amt: FILE_PREP.amt }));
  const artT = art.reduce((a, x) => a + x.amt, 0);
  return { base, L, each, q, X, up: 0, smp, total, art, artT, grand: total + artT };
}
