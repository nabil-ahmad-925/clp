import { esc } from '../../studio/engine/svg';
import { dk, hx } from '../jacket/palette';
import type { Sel } from '../types';
import { kAuto, kPick, type Zones } from './colors';
import { KSL, kCrest, kTorso, kTxt, kUpImg, kZones, type KitDraw } from './parts';

/**
 * The jersey (the design's kJersey) on the kit's 400 × 420 canvas: sleeves with their cuffs, the torso with the
 * pattern's zones (or their own artwork), hem, collar for the cut and neck finish, and its decoration: crest, maker
 * mark, sponsors and the front number on the front; neck text, name and number on the back. Pure.
 */
export type Player = { nm: string; no: string; sz?: string; gk?: boolean };
type JOpt = { player: Player; gk: boolean; bare?: boolean };
const LN = 'rgba(0,0,0,.3)';
const f1 = (n: number) => n.toFixed(1);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

function sleeves(s: Sel, back: boolean, C: Zones, id: (x: string) => string, long: boolean, up: boolean) {
  const SL = long ? KSL.long : s.fit === 'womens' ? KSL.shortW : KSL.short;
  const halves = ['halves', 'quarters'].includes(str(s.tpl)) && !up;
  const cuf = s.cuffCol === 'match' || !s.cuffCol ? C.Trim : hx(s.cuffCol);
  const one = (mir: boolean) => {
    const isSec = halves && (mir ? 'left' : 'right') === (back ? 'left' : 'right');
    const [bx, by, bw, bh] = SL.bb;
    const fill =
      up || s.tpl === 'side'
        ? `<path d="${SL.d}" fill="${C.Primary}"/>`
        : halves
          ? `<path d="${SL.d}" fill="${isSec ? C.Secondary : C.Primary}"/>`
          : `<g clip-path="url(#${id('sc')})"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${C.Primary}"/><g transform="translate(${bx},${by}) scale(${(bw / 100).toFixed(3)})">${kZones(str(s.tpl), Number(s.scale) || 0, bw, bh, 'Front', C, ['Primary', 'Trim'])}</g></g>`;
    const { A, B, u, w } = SL;
    const A2 = [A[0] - w * u[0], A[1] - w * u[1]];
    const B2 = [B[0] - w * u[0], B[1] - w * u[1]];
    return `<path d="${SL.d}" fill="${C.Primary}" stroke="${LN}" stroke-width="1.2"/>${fill}<path d="${SL.d}" fill="url(#${id('m')})"/><path d="${SL.d}" fill="url(#${id('sl')})"/><path d="M${f1(A[0])},${f1(A[1])} L${f1(B[0])},${f1(B[1])} L${f1(B2[0])},${f1(B2[1])} L${f1(A2[0])},${f1(A2[1])} Z" fill="${cuf}" stroke="${LN}" stroke-width=".9"/><path d="M282,92 L${f1(B2[0])},${f1(B2[1])}" stroke="rgba(0,0,0,.14)" stroke-width="1.4" fill="none"/>`;
  };
  return `<g><clipPath id="${id('sc')}"><path d="${SL.d}"/></clipPath>${one(false)}<g transform="translate(400,0) scale(-1,1)">${one(true)}</g></g>`;
}

function collar(s: Sel, back: boolean, C: Zones) {
  const coll = s.collarCol === 'match' || !s.collarCol ? C.Trim : hx(s.collarCol);
  const d = dk(C.Primary, 0.55);
  if (back)
    return s.cut === 'polo'
      ? `<path d="M166,12 Q200,24 234,12 L235,25 Q200,37 165,25 Z" fill="${coll}" stroke="${LN}" stroke-width="1"/><path d="M166,19 Q200,31 234,19" stroke="rgba(0,0,0,.12)" stroke-width="1" fill="none"/>`
      : `<path d="M170,16 Q200,26 230,16" fill="none" stroke="${coll}" stroke-width="6" stroke-linecap="round"/>`;
  if (s.cut === 'vneck')
    return `<path d="M172,17 L200,47 L228,17 Q200,9 172,17 Z" fill="${d}"/><path d="M173,17 Q200,10 227,17" stroke="${dk(coll, 0.25)}" stroke-width="4" fill="none"/>${s.neck === 'vins' ? `<path d="M186,31 L200,46 L214,31 Q200,27 186,31 Z" fill="${C.Accent}"/>` : ''}<path d="M170,16 L200,50 L230,16" fill="none" stroke="${coll}" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (s.cut === 'polo')
    return `<path d="M168,13 Q200,4 232,13 L230,20 Q200,12 170,20 Z" fill="${dk(coll, 0.22)}"/><path d="M188,22 L200,42 L212,22 Q200,18 188,22 Z" fill="${d}"/>${s.neck === 'placket' ? `<path d="M194,30 L206,30 L206,80 L194,80 Z" fill="${coll}" stroke="${LN}" stroke-width=".8"/><circle cx="200" cy="48" r="2.3" fill="${dk(coll, 0.45)}"/><circle cx="200" cy="66" r="2.3" fill="${dk(coll, 0.45)}"/>` : ''}<path d="M170,14 Q158,20 148,38 L182,48 L198,24 Q186,22 170,14 Z" fill="${coll}" stroke="${LN}" stroke-width=".9"/><path d="M230,14 Q242,20 252,38 L218,48 L202,24 Q214,22 230,14 Z" fill="${coll}" stroke="${LN}" stroke-width=".9"/><path d="M152,36 L181,45 M248,36 L219,45" stroke="rgba(0,0,0,.14)" stroke-width="1"/>`;
  return `<path d="M172,17 Q200,42 228,17 Q200,9 172,17 Z" fill="${d}"/><path d="M173,17 Q200,10 227,17" stroke="${dk(coll, 0.25)}" stroke-width="4" fill="none"/><path d="M170,16 Q200,44 230,16" fill="none" stroke="${coll}" stroke-width="6.5" stroke-linecap="round"/>`;
}

function torsoFill(s: Sel, back: boolean, C: Zones, id: (x: string) => string, k: KitDraw) {
  if (s.jmode !== 'up') return `<g transform="translate(116,10) scale(1.68)">${kZones(str(s.tpl), Number(s.scale) || 0, 168, 234, back ? 'Back' : 'Front', C, ['Trim'])}</g>`;
  const u = k.ups.find((x) => x.id === s.jartUp && x.src);
  if (u) return `<image href="${esc(u.src)}" x="116" y="10" width="168" height="234" preserveAspectRatio="xMidYMid slice"/>`;
  return `<rect x="116" y="10" width="168" height="234" fill="url(#${id('ph')})"/><text x="200" y="${back ? 200 : 206}" text-anchor="middle" font-family="Montserrat,Arial" font-weight="800" font-size="10" letter-spacing="1.5" fill="${kAuto(C.Primary)}" opacity=".7">YOUR DESIGN</text>`;
}

function decoration(s: Sel, back: boolean, C: Zones, k: KitDraw, pl: Player, long: boolean) {
  const P = C.Primary;
  const f = str(s.font) || 'Saira Condensed';
  const fill = s.numCol === 'auto' || !s.numCol ? kAuto(P) : hx(s.numCol);
  const out = s.numOut && s.numOut !== 'none' ? hx(s.numOut) : null;
  const T = (x: number, y: number, t: string, fs: number, o: Parameters<typeof kTxt>[5]) => kTxt(k.fonts, x, y, t, fs, o);
  let d = '';
  if (back) {
    const nt = str(s.neckTxt).trim();
    if (nt) d += T(200, 36, nt.toUpperCase(), 7.5, { font: 'Montserrat', fill: kAuto(P), ls: 1.2, max: 70 });
    const nm = s.nnName === '1' && pl.nm ? String(pl.nm).toUpperCase() : '';
    if (nm) d += T(200, 72, nm, 20, { font: f, fill, stroke: out, sw: 1.6, ls: 1.4, max: 132 });
    if (pl.no !== '') d += T(200, nm ? 176 : 166, String(pl.no), nm ? 96 : 104, { font: f, fill, stroke: out, sw: 3.2, max: 150, k: 0.5 });
    return d;
  }
  d += kCrest(s, 238, 72, 30, k.ups);
  if (s.mark === '1') d += T(162, 75, 'CLP', 10.5, { font: 'Montserrat', fill: kPick(P, [C.Trim, C.Accent]), ls: 1, stroke: P, sw: 2.4 });
  const sf = str(s.spF).trim().toUpperCase();
  if (s.spFm === 'text' && sf) d += T(200, 134, sf, Math.min(26, Math.max(13, 150 / (sf.length * 0.62))), { font: 'Montserrat', fill: kPick(P, [C.Accent, '#FFFFFF', '#111111']), max: 136, k: 0.66 });
  else if (s.spFm === 'up' && s.spFup) d += kUpImg(k.ups, s.spFup, 146, 108, 108, 40);
  if (s.nnFront === '1' && pl.no !== '') d += T(200, 200, String(pl.no), 34, { font: f, fill, stroke: out, sw: 2.2 });
  const ss = s.spSm === 'text' ? str(s.spS).trim().toUpperCase() : '';
  if (ss || (s.spSm === 'up' && s.spSup)) {
    const [x, y] = long ? [331, 118] : [318, 80];
    d += `<g transform="rotate(66 ${x} ${y})"><rect x="${x - 17}" y="${y - 6.5}" width="34" height="13" rx="2.5" fill="#F4F2EC" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>${ss ? T(x, y + 3.4, ss, 8.5, { font: 'Montserrat', fill: '#111111', max: 30, k: 0.66 }) : kUpImg(k.ups, s.spSup, x - 16, y - 6, 32, 12)}</g>`;
  }
  return d;
}

export function kJersey(s: Sel, back: boolean, C: Zones, id: (x: string) => string, k: KitDraw, o: JOpt) {
  const long = s.slv === 'long' || o.gk;
  const torso = kTorso(s, back);
  const hem = `<g clip-path="url(#${id('tc')})"><path d="M118,232 Q200,241 282,232" stroke="${C.Trim}" stroke-width="7" fill="none"/></g>`;
  const folds = back ? '<path d="M160,120 Q200,130 240,120" stroke="rgba(0,0,0,.06)" stroke-width="4" fill="none"/>' : '<path d="M150,118 Q156,178 150,226 M250,118 Q244,178 250,226" stroke="rgba(0,0,0,.06)" stroke-width="5" fill="none"/>';
  const body = `<g><clipPath id="${id('tc')}"><path d="${torso}"/></clipPath><path d="${torso}" fill="${C.Primary}" stroke="${LN}" stroke-width="1.3"/><g clip-path="url(#${id('tc')})">${torsoFill(s, back, C, id, k)}</g>${hem}<path d="${torso}" fill="url(#${id('m')})"/><path d="${torso}" fill="url(#${id('sh')})"/>${folds}</g>`;
  const base = sleeves(s, back, C, id, long, s.jmode === 'up') + body + `<g>${collar(s, back, C)}</g>`;
  return o.bare ? base : base + decoration(s, back, C, k, o.player, long);
}
