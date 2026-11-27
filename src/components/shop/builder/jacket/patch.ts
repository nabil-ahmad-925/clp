import { esc } from '../../studio/engine/svg';
import type { Graphic } from '../../studio/engine/types';
import type { BUpload, Patch } from '../types';
import { dk, hx, lum } from './palette';

/**
 * One patch drawn at its spot (the design's vjPatch): an uploaded art in a felt circle, a library icon in a felt
 * circle, or a letter, number or year in chenille (raised, thick border) or embroidery (stitched border). Pure.
 */
export function patchSvg(p: Patch | undefined, cx: number, cy: number, s: number, ups: BUpload[], graphics: Graphic[]) {
  if (!p || p.src === 'none') return '';
  const F = hx(p.felt, '#C9A24B');
  const B = hx(p.bord, '#F4F2EC');
  const ch = p.kind !== 'emb';
  const bw = ch ? s * 0.075 : s * 0.04;
  const stitch = ch ? '' : 'stroke-dasharray="2 2"';
  if (p.src === 'up') {
    const u = ups.find((x) => x.id === p.up);
    const art = u?.src ? `<image href="${esc(u.src)}" x="${cx - s * 0.33}" y="${cy - s * 0.33}" width="${s * 0.66}" height="${s * 0.66}" preserveAspectRatio="xMidYMid meet"/>` : `<text x="${cx}" y="${cy + s * 0.06}" text-anchor="middle" font-family="Montserrat,Arial" font-weight="800" font-size="${s * 0.18}" fill="${B}">ART</text>`;
    return `<g class="vj-patch"><circle cx="${cx}" cy="${cy}" r="${s / 2}" fill="${F}" stroke="${B}" stroke-width="${bw}"/>${art}</g>`;
  }
  if (p.cat === 'I') {
    const g = graphics.find((x) => x.id === p.val) ?? graphics.find((x) => x.id === 'ball') ?? graphics[0];
    if (!g) return '';
    const [, , vw, vh] = g.vb.split(' ').map(Number);
    const ar = vw / vh;
    const k = s * 0.62;
    const w = ar >= 1 ? k : k * ar;
    const h = ar >= 1 ? k / ar : k;
    const c2 = lum(F) > 0.6 ? '#151515' : F;
    return `<g class="vj-patch"><circle cx="${cx}" cy="${cy}" r="${s / 2}" fill="${F}" stroke="${B}" stroke-width="${bw}" ${stitch}/><svg x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" viewBox="${esc(g.vb)}">${g.s.replace(/#c1/g, B).replace(/#c2/g, c2)}</svg></g>`;
  }
  const txt = String(p.val || 'A').slice(0, 6);
  const fs = p.cat === 'L' ? s * 0.95 : txt.length > 3 ? s * 0.36 : txt.length > 2 ? s * 0.46 : s * 0.6;
  const shadow = ch ? `<text x="${cx}" y="${cy + fs * 0.34}" text-anchor="middle" font-family="Graduate, Rockwell, serif" font-size="${fs.toFixed(1)}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="${(fs * 0.012).toFixed(2)}">${esc(txt)}</text>` : '';
  return `<g class="vj-patch"><text x="${cx}" y="${cy + fs * 0.34}" text-anchor="middle" font-family="Graduate, Rockwell, serif" font-size="${fs.toFixed(1)}" fill="${F}" stroke="${B}" stroke-width="${(ch ? fs * 0.11 : fs * 0.06).toFixed(1)}" stroke-linejoin="round" paint-order="stroke" ${ch ? '' : 'stroke-dasharray="1.5 1.2"'}>${esc(txt)}</text>${shadow}</g>`;
}
/** The darker shade used for snap shadows. */
export const shade = (c: string) => dk(c, 0.35);
