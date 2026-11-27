import { dk, hx } from '../jacket/palette';
import type { Sel } from '../types';
import { KIT_GK0, KIT_WAYS, kAuto, kPick, zonesOf, type Zones } from './colors';
import { kJersey, type Player } from './kitJersey';
import { kDefs, kTxt, type KitDraw } from './parts';

/**
 * The soccer kit drawn from its choices (the design's kitSvg, kShorts, kSock, kitMini): jersey, shorts and socks on a
 * 400 × 420 canvas, front or back, for one player of the roster (or a sample player), in the goalkeeper's colors for a
 * keeper; the jersey alone; a small jersey for the choice cards. `uid` keeps each drawing's ids apart. Pure: one markup
 * for the builder, the item page, requests and the admin's preview.
 */
const LN = 'rgba(0,0,0,.3)';
export const rosterOf = (s: Sel): Player[] => (Array.isArray(s.ros) ? (s.ros as Player[]) : []);
export const colsOf = (s: Sel) => zonesOf(s.cols, KIT_WAYS[0][1]);
export const gkColsOf = (s: Sel) => zonesOf(s.gkCols, KIT_GK0);

/** The player shown: the one picked to preview, else the first outfield player, else RUIZ 10. */
export function kitPlayer(s: Sel): Player {
  const R = rosterOf(s);
  const x = R[Math.min(Math.max(0, Number(s.kp) || 0), R.length - 1)] ?? R.find((r) => !r.gk);
  return x && (x.nm || x.no) ? { nm: String(x.nm ?? ''), no: String(x.no ?? ''), gk: Boolean(x.gk) } : { nm: 'RUIZ', no: '10', gk: false };
}

function shorts(s: Sel, back: boolean, C: Zones, id: (x: string) => string, k: KitDraw, pl: Player) {
  const base = s.shorts === 'match' ? C.Primary : hx(s.shortsCol);
  const trim = s.shorts === 'match' ? C.Trim : dk(base, 0.18);
  const d = 'M128,248 L272,248 L283,350 Q247,356 210,354 L200,316 L190,354 Q153,356 117,350 Z';
  const stripe =
    s.shorts === 'stripe'
      ? `<path d="M127,260 L138,260 L129,352 L118,350 Z M273,260 L262,260 L271,352 L282,350 Z" fill="${hx(s.stripeCol)}"/>`
      : s.shorts === 'match'
        ? `<path d="M127,260 L131,260 L122,351 L118,350 Z M273,260 L269,260 L278,351 L282,350 Z" fill="${C.Secondary}"/>`
        : '';
  const num =
    !back && s.nnShorts === '1' && pl.no !== ''
      ? kTxt(k.fonts, 152, 341, String(pl.no), 22, { font: String(s.font || ''), fill: s.numCol === 'auto' || !s.numCol ? kAuto(base) : hx(s.numCol), stroke: s.numOut && s.numOut !== 'none' ? hx(s.numOut) : null, sw: 1.4 })
      : '';
  const front = `<path d="M200,262 L200,314" stroke="rgba(0,0,0,.22)" stroke-width="1"/><path d="M196,261 Q192,271 194,280 M204,261 Q208,271 206,280" stroke="${kPick(base, [C.Trim, '#FFFFFF', '#111111'])}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  const pocket = !back && s.pocket === '1' ? `<path d="M247,272 L257,302" stroke="${dk(base, 0.5)}" stroke-width="2.2" stroke-linecap="round"/><path d="M247,272 L257,302" stroke="${kAuto(dk(base, 0.5))}" stroke-width=".6" stroke-dasharray="1.2 1.4" opacity=".55"/><rect x="244.5" y="268.5" width="5" height="7" rx="1.2" fill="#BFC3C7" stroke="#555" stroke-width=".5"/>` : '';
  return `<g><clipPath id="${id('shc')}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}" stroke="${LN}" stroke-width="1.3"/><g clip-path="url(#${id('shc')})">${stripe}<path d="M117,350 Q153,356 190,354 M210,354 Q247,356 283,350" stroke="${trim}" stroke-width="12" fill="none"/><path d="M128,248 L272,248 L273.3,261 L126.7,261 Z" fill="${dk(base, 0.14)}"/><path d="M128,252 L272,252 M128,256.5 L272,256.5" stroke="rgba(0,0,0,.12)" stroke-width=".8"/></g><path d="${d}" fill="url(#${id('m')})"/><path d="${d}" fill="url(#${id('sh2')})"/>${back ? '<path d="M200,262 L200,312" stroke="rgba(0,0,0,.16)" stroke-width="1"/>' : front}${pocket}${num}</g>`;
}

function sock(s: Sel, C: Zones, id: (x: string) => string, mir: boolean) {
  const base = s.socks === 'match' ? C.Primary : hx(s.socksCol);
  const hoop = hx(s.hoopCol);
  const cuff = s.socks === 'match' ? C.Trim : s.socks === 'hoops' ? hoop : dk(base, 0.14);
  const d = 'M50,252 L96,252 L96,372 Q98,398 76,404 L42,412 Q26,414 24,402 Q22,390 36,386 L50,380 Z';
  const cid = id(`sk${mir ? 'r' : 'l'}`);
  const hoops = s.socks === 'hoops' ? [284, 300, 316].map((y) => `<rect x="40" y="${y}" width="66" height="9" fill="${hoop}"/>`).join('') : s.socks === 'match' ? `<rect x="40" y="274" width="66" height="3.5" fill="${C.Secondary}"/>` : '';
  const dot = kAuto(base) === '#111111' ? '#3A3A3A' : '#E8E6E0';
  const grip = s.grip === '1' ? Array.from({ length: 7 }, (_, i) => `<ellipse cx="${32 + i * 8}" cy="${409 - i * 1.2}" rx="2.4" ry="1.5" fill="${dot}"/>`).join('') : '';
  const rib = Array.from({ length: 8 }, (_, i) => `<path d="M${54 + i * 5.5},252 L${54 + i * 5.5},270" stroke="rgba(0,0,0,.12)" stroke-width=".8"/>`).join('');
  return `<g${mir ? ' transform="translate(400,0) scale(-1,1)"' : ''}><clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}" stroke="${LN}" stroke-width="1.2"/><g clip-path="url(#${cid})"><rect x="40" y="250" width="66" height="20" fill="${cuff}"/>${rib}${hoops}<path d="M96,372 Q98,398 76,404 L72,391 Q86,388 87,372 Z" fill="rgba(0,0,0,.12)"/><path d="M42,412 Q26,414 24,402 Q22,390 36,386 L41,398 Z" fill="rgba(0,0,0,.1)"/>${grip}</g><path d="${d}" fill="url(#${id('m')})"/><path d="${d}" fill="url(#${id('sh3')})"/></g>`;
}

type KitOpt = { player?: Player; gk?: boolean; only?: 'jersey'; label?: string };
export function kitSvg(s: Sel, side: 'front' | 'back', k: KitDraw, o: KitOpt = {}) {
  const id = (x: string) => `${k.uid}${side[0]}${x}`;
  const back = side === 'back';
  const pl = o.player ?? kitPlayer(s);
  const gk = (Boolean(pl.gk) && s.gk === '1') || Boolean(o.gk);
  const C = gk ? gkColsOf(s) : colsOf(s);
  const jo = { player: pl, gk };
  if (o.only === 'jersey') return `<svg viewBox="40 0 320 252" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label ?? `${back ? 'Back' : 'Front'} of the jersey`}">${kDefs(id)}${kJersey(s, back, C, id, k, jo)}</svg>`;
  const label = `${back ? 'Back' : 'Front'} of the soccer kit: jersey, shorts and socks${gk ? ', goalkeeper colors' : ''}`;
  return `<svg viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${kDefs(id)}<g>${sock(s, C, id, false)}${sock(s, C, id, true)}</g>${shorts(s, back, C, id, k, pl)}${kJersey(s, back, C, id, k, jo)}</svg>`;
}

/** A small bare jersey (no decoration) for a choice card. */
export function kitMini(s: Sel, k: KitDraw, cols?: Zones) {
  const id = (x: string) => `${k.uid}${x}`;
  return `<svg viewBox="50 4 300 244" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${kDefs(id)}<g>${kJersey(s, false, cols ?? colsOf(s), id, k, { player: { nm: '', no: '' }, gk: false, bare: true })}</g></svg>`;
}
