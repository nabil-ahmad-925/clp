import { esc } from '../../studio/engine/svg';
import type { Graphic } from '../../studio/engine/types';
import type { BUpload, Sel } from '../types';
import { VJ_LEFT, VJ_SPOTS, dk, hx, lum, stripeLines } from './palette';
import { patchSvg } from './patch';

/**
 * The varsity jacket drawn from its choices (the design's vjSvg), front or back, on a 400 × 420 canvas: body and
 * sleeves in their materials (wool texture, satin sheen, leather gloss), the cut (classic snap with a rib collar,
 * hooded, bomber with a zip), knit trim with its stripes, snaps, pocket welts, the patches, the back arch and the
 * front name. `uid` keeps each drawing's ids apart. Pure: one markup for the builder, the product page, requests and
 * the admin's preview (its scripts/sync-widgets.mjs copies this file and its parts; edit them here).
 */
export type JacketCtx = { fontCss: (id: string) => string; graphics: Graphic[]; ups: BUpload[]; uid: string };
const LN = 'rgba(0,0,0,.32)';
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);

function defs(id: (x: string) => string, st: string) {
  const arcY = st === 'hooded' ? 156 : 150;
  const arcQ = st === 'hooded' ? 112 : 102;
  return `<defs><filter id="${id('w')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.05"/><feComposite in2="SourceAlpha" operator="in"/></filter>
<linearGradient id="${id('sh')}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
<linearGradient id="${id('sa')}" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".26"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".66" stop-color="#fff" stop-opacity=".18"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="${id('le')}" cx=".35" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>
<linearGradient id="${id('sl')}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
<path id="${id('arc')}" d="M118,${arcY} Q200,${arcQ} 282,${arcY}"/></defs>`;
}

/** A surface's material: wool texture, satin sheen or leather gloss. */
const material = (id: (x: string) => string) => (d: string, m: string, c: string) =>
  m === 'wool' ? `<path d="${d}" fill="#000" filter="url(#${id('w')})" opacity="${lum(c) > 0.6 ? 0.12 : 0.22}"/>` : m === 'satin' ? `<path d="${d}" fill="url(#${id('sa')})"/>` : `<path d="${d}" fill="url(#${id('le')})"/>`;

function collarOf(s: Sel, st: string, back: boolean, id: (x: string) => string) {
  const col = hx(s.collarCol);
  const n = Number(s.stripes) || 0;
  const s1 = hx(s.stripe1, '#C9A24B');
  const s2 = hx(s.stripe2, '#F4F2EC');
  if (st === 'classic' && !back) {
    const d = 'M150,62 Q200,40 250,62 L240,80 Q214,78 205,104 L195,104 Q186,78 160,80 Z';
    const lines = n ? [1, 2, 3].slice(0, n).map((_, i) => `<path d="M150,${64 + i * 5} Q200,${43 + i * 5} 250,${64 + i * 5}" stroke="${n === 3 && i === 1 ? s2 : s1}" stroke-width="${n === 1 ? 4.5 : 2.6}" fill="none"/>`).join('') : '';
    return `<g id="vj-collar"><clipPath id="${id('cc')}"><path d="${d}"/></clipPath><path d="${d}" fill="${col}" stroke="${LN}" stroke-width="1.2"/><g clip-path="url(#${id('cc')})">${lines}</g><path d="M200,58 L200,104" stroke="rgba(0,0,0,.2)" stroke-width="1"/></g>`;
  }
  if (st === 'bomber' || (st === 'classic' && back)) {
    const d = back ? 'M156,56 Q200,68 244,56 L246,76 Q200,88 154,76 Z' : 'M154,56 Q200,46 246,56 L248,78 Q200,68 152,78 Z';
    const y0 = back ? 60 : 58;
    const q = back ? 72 : 50;
    const set: [number, string, number][] = n === 1 ? [[0.5, s1, 4]] : n === 2 ? [[0.35, s1, 2.4], [0.65, s1, 2.4]] : n === 3 ? [[0.28, s1, 2], [0.5, s2, 2], [0.72, s1, 2]] : [];
    return `<g id="vj-collar"><path d="${d}" fill="${col}" stroke="${LN}" stroke-width="1.2"/>${set.map(([t, c, w]) => `<path d="M155,${(y0 + t * 18).toFixed(1)} Q200,${(q + t * 18).toFixed(1)} 245,${(y0 + t * 18).toFixed(1)}" stroke="${c}" stroke-width="${w}" fill="none"/>`).join('')}</g>`;
  }
  if (st === 'hooded' && !back) return `<path id="vj-collar" d="M163,63 Q200,86 237,63" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  return '';
}

function closureOf(s: Sel, st: string, back: boolean) {
  if (back) return '';
  if (st === 'bomber') return `<g id="vj-close"><path d="M200,78 L200,392" stroke="#262626" stroke-width="3.2"/><path d="M200,80 L200,390" stroke="#8E8E8E" stroke-width="1" stroke-dasharray="1.6 1.6"/><rect x="196" y="82" width="8" height="15" rx="2" fill="#BFC3C7" stroke="#555" stroke-width=".8"/></g>`;
  const snap = s.snapCol === 'match' ? dk(hx(s.bodyCol), 0.12) : hx(s.snapCol, '#C9A24B');
  const ys = [124, 162, 200, 238, 276, 314, 348, 377];
  return `<g id="vj-close"><path d="M200,${st === 'hooded' ? 66 : 104} L200,360" stroke="rgba(0,0,0,.4)" stroke-width="1.5"/>${ys.map((y) => `<circle cx="203" cy="${y}" r="5.4" fill="${snap}" stroke="${dk(snap, 0.35)}" stroke-width="1"/><circle cx="201.6" cy="${y - 1.6}" r="1.6" fill="#fff" opacity=".55"/>`).join('')}</g>`;
}

function hood(s: Sel, st: string, back: boolean, mat: ReturnType<typeof material>) {
  if (st !== 'hooded') return { behind: '', back: '' };
  const body = hx(s.bodyCol);
  const m = str(s.bodyMat, 'wool');
  if (!back) {
    const d = 'M146,72 C130,18 166,2 200,2 C234,2 270,18 254,72 Z';
    return { behind: `<g id="vj-hood"><path d="${d}" fill="${body}" stroke="${LN}" stroke-width="1.3"/>${mat(d, m, body)}<path d="M162,70 C156,32 176,18 200,18 C224,18 244,32 238,70 Z" fill="${dk(hx(s.linCol), 0.25)}"/></g>`, back: '' };
  }
  const d = 'M148,66 C138,36 160,18 200,18 C240,18 262,36 252,66 Q248,116 200,124 Q152,116 148,66 Z';
  return { behind: '', back: `<g id="vj-hood"><path d="${d}" fill="${body}" stroke="${LN}" stroke-width="1.3"/>${mat(d, m, body)}<path d="M200,20 L200,123" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/><path d="M151,70 Q200,92 249,70" stroke="${hx(s.collarCol)}" stroke-width="6" fill="none"/></g>` };
}

export function jacketSvg(s: Sel, side: 'front' | 'back', c: JacketCtx) {
  const back = side === 'back';
  const id = (x: string) => `${c.uid}${x}`;
  const mat = material(id);
  const st = str(s.style, 'classic');
  const body = hx(s.bodyCol);
  const slv = hx(s.slvCol, '#E8DDC2');
  const n = Number(s.stripes) || 0;
  const s1 = hx(s.stripe1, '#C9A24B');
  const s2 = hx(s.stripe2, '#F4F2EC');
  const torso = back ? 'M120,80 L163,64 Q200,72 237,64 L280,80 C288,118 286,148 281,172 L285,362 L115,362 L119,172 C114,148 112,118 120,80 Z' : 'M120,80 L163,62 Q200,84 237,62 L280,80 C288,118 286,148 281,172 L285,362 L115,362 L119,172 C114,148 112,118 120,80 Z';
  const slvMat = s.slvMat === 'wool' ? 'wool' : 'leather';
  const sleeve = `<path d="${VJ_LEFT.sl}" fill="${slv}" stroke="${LN}" stroke-width="1.3"/>${mat(VJ_LEFT.sl, slvMat, slv)}<path d="${VJ_LEFT.sl}" fill="url(#${id('sl')})"/><path d="M98,150 Q92,220 74,300" stroke="rgba(0,0,0,.12)" stroke-width="2" fill="none"/><path d="${VJ_LEFT.cf}" fill="${hx(s.cuffCol)}" stroke="${LN}" stroke-width="1.2"/>${stripeLines(n, [44, 322], [96, 330], [40, 352], [92, 360], s1, s2, 3.2)}<path d="M50,328 L46,354 M58,329 L54,355 M66,330 L62,356 M74,331 L70,357 M82,332 L78,358 M90,333 L86,359" stroke="rgba(0,0,0,.1)" stroke-width="1"/>`;
  const sleeves = `<g id="vj-sleeves">${sleeve}<g transform="translate(400,0) scale(-1,1)">${sleeve}</g></g>`;
  const h = hood(s, st, back, mat);
  const waistD = 'M115,360 L285,360 L283,394 L117,394 Z';
  const ribs = Array.from({ length: 21 }, (_, i) => `<path d="M${124 + i * 7.6},363 L${124 + i * 7.6},391" stroke="rgba(0,0,0,.08)" stroke-width="1"/>`).join('');
  const waist = `<g id="vj-waist"><path d="${waistD}" fill="${hx(s.waistCol)}" stroke="${LN}" stroke-width="1.2"/>${stripeLines(n, [115, 360], [285, 360], [117, 394], [283, 394], s1, s2, 3.4)}${ribs}${back ? '' : '<path d="M200,360 L200,394" stroke="rgba(0,0,0,.35)" stroke-width="1.4"/>'}</g>`;
  const welt = (d: string) => `<path d="${d}" stroke="${LN}" stroke-width="9.5" stroke-linecap="round" opacity=".35"/><path d="${d}" stroke="${slv}" stroke-width="7.6" stroke-linecap="round"/>`;
  const pockets = back ? '' : `<g id="vj-pockets">${welt('M138,252 L150,304')}${welt('M262,252 L250,304')}</g>`;
  const P = s.patches ?? {};
  const patches = VJ_SPOTS.filter((x) => x.side === side).map((x) => patchSvg(P[x.k], x.x, x.y, x.s, c.ups, c.graphics)).join('');
  const font = c.fontCss(str(s.font, 'Graduate')).replace(/"/g, "'");
  const tc = hx(s.textCol, '#C9A24B');
  const backText = str(s.backText).trim();
  const arch = back && backText ? `<text font-family="${esc(font)}" font-size="${backText.length > 9 ? 28 : 34}" fill="${tc}" stroke="${hx(s.textOut, '#F4F2EC')}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" letter-spacing="1.5" text-anchor="middle"><textPath href="#${id('arc')}" startOffset="50%">${esc(backText.toUpperCase())}</textPath></text>` : '';
  const frontName = str(s.frontName).trim();
  const name = !back && frontName ? `<text x="150" y="${P.rc && P.rc.src !== 'none' ? 222 : 176}" text-anchor="middle" font-family="Yellowtail, 'Brush Script MT', cursive" font-size="20" fill="${tc}">${esc(frontName)}</text>` : '';
  const seams = back ? '<path d="M160,180 Q200,190 240,180" stroke="rgba(0,0,0,.08)" stroke-width="3" fill="none"/>' : '<path d="M150,200 Q156,270 152,344 M250,200 Q244,270 248,344" stroke="rgba(0,0,0,.07)" stroke-width="5" fill="none"/>';
  return `<svg viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${back ? 'Back' : 'Front'} of the varsity jacket">${defs(id, st)}${h.behind}<g id="vj-body"><path d="${torso}" fill="${body}" stroke="${LN}" stroke-width="1.3"/>${mat(torso, str(s.bodyMat, 'wool'), body)}<path d="${torso}" fill="url(#${id('sh')})"/>${seams}</g>${sleeves}${collarOf(s, st, back, id)}${h.back}${waist}${closureOf(s, st, back)}${pockets}<g id="vj-patches">${patches}</g><g id="vj-text">${arch}${name}</g></svg>`;
}
