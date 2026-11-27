import type { WsAsset } from '@/content/wsDrawing';
import type { El, Library, View } from './types';
import { esc, hex } from './svg';
import { textSvg } from './text';
import { tplZoneSvg } from './templates';

/**
 * A layer's picture (the design's d2ArtSvg), its height for a width of 1 (d2Ar), its name in the layer list (d2Name),
 * and whether it goes outside the print area (d3Out). One markup for the canvas, preview and print file. Pure.
 */
export type ArtCtx = { lib: Library; asset: (id: string) => WsAsset | undefined };

export function gfxSvg(lib: Library, id: string, c1: string, c2: string) {
  const g = lib.graphics.find((x) => x.id === id);
  if (!g) return '';
  return `<svg viewBox="${esc(g.vb)}">${g.s.replace(/#c1/g, hex(c1)).replace(/#c2/g, c2 === 'none' ? 'none' : hex(c2, '#DCBD7D'))}</svg>`;
}

/** A brand kit asset or licensed art as a picture (a badge's circle, a word in the CLP italic, an uploaded image). */
function assetSvg(a: { kind: string; mono?: string; bg?: string; word?: string; src?: string }, fill?: string | null) {
  if (a.kind === 'img' && a.src) return `<img src="${esc(a.src)}" alt="" />`;
  if (a.kind === 'badge') {
    const w = a.mono ?? '';
    return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="${hex(a.bg, '#111111')}" stroke="#fff" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-family="Montserrat,sans-serif" font-style="italic" font-weight="800" font-size="${w.length > 3 ? 24 : 32}" fill="#fff">${esc(w)}</text></svg>`;
  }
  const w = a.word ?? a.mono ?? '';
  const W = w.length * 60 + 20;
  return `<svg viewBox="0 0 ${W} 100" preserveAspectRatio="none"><text x="${W / 2}" y="76" text-anchor="middle" font-family="Montserrat,sans-serif" font-style="italic" font-weight="800" font-size="84" fill="${hex(fill, '#FFFFFF')}">${esc(w)}</text></svg>`;
}

const licensedAsset = (lib: Library, id?: string) => {
  const l = lib.licensed.find((x) => x.id === id);
  if (!l) return null;
  return l.src ? { kind: 'img', src: l.src } : { kind: l.t === 'badge' ? 'badge' : 'word', mono: l.w, bg: l.bg, word: l.w };
};

export function artSvg(e: El, c: ArtCtx): string {
  if (e.k === 'text') return textSvg(e, c.lib.fonts).svg;
  if (e.k === 'gfx') return gfxSvg(c.lib, e.g ?? '', e.fill || '#FFFFFF', e.two === false ? 'none' : e.fill2 || '#DCBD7D');
  if (e.k === 'tpl') return tplZoneSvg(e.t ?? 'hoops', e.p ?? 0, e.z ?? 'Primary', e.pn ?? 'Front', e.vh ?? 100, hex(e.fill));
  if (e.k === 'img') return e.src ? `<img src="${esc(e.src)}" alt="" />` : '';
  const a = e.lib ? licensedAsset(c.lib, e.lib) : c.asset(e.a ?? '');
  return a ? assetSvg(a, e.fill) : '';
}

/** Height for a width of 1. */
export function aspectOf(e: El, c: ArtCtx): number {
  if (e.k === 'text') {
    const t = textSvg(e, c.lib.fonts);
    return t.H / t.W;
  }
  if (e.k === 'gfx') {
    const g = c.lib.graphics.find((x) => x.id === e.g);
    if (!g) return 1;
    const vb = g.vb.split(' ').map(Number);
    return vb[3] / vb[2];
  }
  if (e.k === 'tpl') return (e.vh ?? 100) / 100;
  if (e.k === 'img') return e.ar || 1;
  const a = e.lib ? licensedAsset(c.lib, e.lib) : c.asset(e.a ?? '');
  if (!a) return 1;
  if (a.kind === 'word') return 100 / ((a.word ?? a.mono ?? '').length * 60 + 20);
  return 1;
}

export function nameOf(e: El, c: ArtCtx): string {
  if (e.k === 'text') return `“${String(e.text ?? '').split('\n').join(' ')}”`;
  if (e.k === 'gfx') return c.lib.graphics.find((x) => x.id === e.g)?.n ?? 'Graphic';
  if (e.k === 'tpl') {
    // CLP's own template (Design library) by its name and zone names; the design's by the pattern's.
    const own = e.tid ? c.lib.templates.find((x) => x.id === e.tid) : undefined;
    const zi = ['Primary', 'Secondary', 'Accent', 'Trim'].indexOf(e.z ?? '');
    return `${own?.n ?? c.lib.templates.find((x) => x.id === e.t)?.n ?? 'Template'} · ${own?.zones?.[zi] || e.z}`;
  }
  if (e.k === 'img') return e.file || 'Upload';
  if (e.lib) return c.lib.licensed.find((l) => l.id === e.lib)?.n ?? 'Licensed art';
  return c.asset(e.a ?? '')?.name ?? 'Art';
}

export const hidden = (e?: El | null) => Boolean(e && (e.hid || e.op === 0));

/** It goes outside the print area. */
export function outside(v: View, e: El, c: ArtCtx) {
  const half = e.w / 2;
  const halfH = (e.w * aspectOf(e, c) * v.w) / v.h / 2;
  return e.x - half < -0.01 || e.x + half > 1.01 || e.y - halfH < -0.01 || e.y + halfH > 1.01;
}
