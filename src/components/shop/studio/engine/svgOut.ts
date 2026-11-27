import { aspectOf, artSvg, hidden, type ArtCtx } from './art';
import { n2 } from './svg';
import type { El, View } from './types';

/**
 * A view as one SVG (the design's Download Layered SVG): the print area at full size (hundredths of an inch), one
 * group per layer in order, each layer's own picture inside it at its place, size, turn and flip. Hidden layers are
 * left out. The same markup sits on the item for the request's mockups. Pure.
 */
const U = 100;

function layer(e: El, v: View, c: ArtCtx, i: number) {
  const W = v.w * U;
  const H = v.h * U;
  const w = e.w * W;
  const h = w * aspectOf(e, c);
  const inner = artSvg(e, c);
  const at = `x="${n2(-w / 2)}" y="${n2(-h / 2)}" width="${n2(w)}" height="${n2(h)}"`;
  const pic = inner.startsWith('<img')
    ? // Its link, already escaped by artSvg.
      `<image ${at} preserveAspectRatio="none" href="${/src="([^"]*)"/.exec(inner)?.[1] ?? ''}"/>`
    : inner.replace(/^<svg/, `<svg ${at}`);
  const tf = `translate(${n2(e.x * W)} ${n2(e.y * H)}) rotate(${n2(e.rot || 0)}) scale(${e.flip ? -1 : 1} 1)`;
  return `<g id="layer-${i + 1}" transform="${tf}" opacity="${e.op ?? 1}">${pic}</g>`;
}

/** The layers that print, in order (the roster's after the design's). */
export const printed = (els: El[], roster: El[] = []) => [...els.filter((e) => !hidden(e)), ...roster];

const body = (v: View, els: El[], c: ArtCtx, roster: El[]) =>
  printed(els, roster)
    .map((e, i) => layer(e, v, c, i))
    .join('');

export function printSvg(v: View, els: El[], c: ArtCtx, roster: El[] = []) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(v.w * U)} ${n2(v.h * U)}" width="${v.w}in" height="${v.h}in">${body(v, els, c, roster)}</svg>`;
}

/** The view on the item (a print spot over its drawing, a full-wrap panel on its own), on a 100×100 canvas. */
export function mockSvg(v: View, els: El[], c: ArtCtx, box: [number, number, number, number], item: string, roster: El[] = []) {
  const [left, top, bw, bh] = box;
  const area = `<svg x="${n2(left)}" y="${n2(top)}" width="${n2(bw)}" height="${n2(bh)}" viewBox="0 0 ${n2(v.w * U)} ${n2(v.h * U)}" preserveAspectRatio="none">${body(v, els, c, roster)}</svg>`;
  const art = v.wrap ? '<rect width="100" height="100" fill="#FFFFFF"/>' : item.replace(/^<svg/, '<svg x="9" y="9" width="82" height="82"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#F4F3F0"/>${art}${area}</svg>`;
}
