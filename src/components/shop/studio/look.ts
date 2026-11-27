import { SHAPES } from '@/content/wholesale';
import { esc, hex, lum } from './engine/svg';
import type { El, Library, Look } from './engine/types';

/**
 * How the look shows on the canvas and in Preview (the design's d3Fx, d3Tex, d3MatSw, d3FxSw): each method's filter
 * on a layer, the material's weave over the item, and the small swatches of both. Print files never get them. Pure.
 */
export type Fx = { o: React.CSSProperties; i: React.CSSProperties };
const NONE: Fx = { o: {}, i: {} };

export function fxOf(e: El, look: Look, lib: Library, o: { files?: boolean; wrap?: boolean; rosterMeth?: string }): Fx {
  if (e.k === 'tpl' || o.files) return NONE;
  const m = o.rosterMeth ?? look.meth;
  const fx = lib.methods[m]?.effect;
  if (!fx) return NONE;
  if (fx === 'laser') return { o: {}, i: { filter: `url(#d3x-${/ssp|metal/.test(look.mat) ? 'laserd' : 'laser'})` } };
  if (fx === 'sub' && !o.rosterMeth && !o.wrap) return { o: { mixBlendMode: 'multiply' }, i: { filter: 'url(#d3x-sub)' } };
  if (fx === 'sub') return { o: {}, i: { filter: 'url(#d3x-screen)' } };
  if (fx === 'patch') return { o: {}, i: { filter: `url(#d3x-${lum(e.fill || '#FFFFFF') > 0.4 ? 'patch' : 'patchl'})` } };
  return { o: {}, i: { filter: `url(#d3x-${fx})` } };
}

/** The material's weave pattern id, or '' for none. */
export const patOf = (lib: Library, mat: string) => {
  const p = lib.materials[mat]?.look ?? '';
  return p === 'none' ? '' : p;
};

/** The item's drawing in its color, with the material's weave over it (the board's mockup). */
export function itemSvg(shape: string, color: string, pat: string) {
  const sh = SHAPES[shape] ?? SHAPES.tee;
  const c = hex(color, '#111111');
  const line = lum(c) > 0.5 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.22)';
  const weave = pat ? `<path d="${sh.d}" fill="url(#d3pat-${esc(pat)})" stroke="none" pointer-events="none"/>` : '';
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><path d="${sh.d}" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width=".6" fill-rule="evenodd"/>${weave}${sh.d2 ? `<path d="${sh.d2}" fill="none" stroke="${line}" stroke-width=".8"/>` : ''}</svg>`;
}

export const matSwatch = (pat: string, bg: string) => `<svg viewBox="0 0 8 8" preserveAspectRatio="none"><rect width="8" height="8" fill="${hex(bg)}"/>${pat ? `<rect width="8" height="8" fill="url(#d3pat-${esc(pat)})"/>` : ''}</svg>`;

export function fxSwatch(lib: Library, meth: string, mat: string, bg: string): { style: React.CSSProperties; svg: string } {
  const c = lum(bg) > 0.45 ? '#1F3A68' : '#DCBD7D';
  const fx = lib.methods[meth]?.effect;
  const style: React.CSSProperties =
    fx === 'laser' ? { filter: `url(#d3x-${/ssp|metal/.test(mat) ? 'laserd' : 'laser'})` } : fx === 'sub' ? { filter: 'url(#d3x-sub)', mixBlendMode: 'multiply' } : fx === 'patch' ? { filter: 'url(#d3x-patch)' } : fx ? { filter: `url(#d3x-${fx})` } : {};
  return { style, svg: `<svg viewBox="0 0 34 34"><path d="M17 3l4 9 10 1-7.5 6.6 2.2 9.6L17 24l-8.7 5.2 2.2-9.6L3 13l10-1z" fill="${c}"/></svg>` };
}
