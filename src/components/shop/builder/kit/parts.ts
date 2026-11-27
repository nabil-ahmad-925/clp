import { tplGen } from '../../studio/engine/templates';
import { esc } from '../../studio/engine/svg';
import type { Font } from '../../studio/engine/types';
import type { BUpload, Sel } from '../types';
import { KIT_ZONES, type Zones } from './colors';

/**
 * The soccer kit drawing's parts (the design's KSL, kTorso, kZones, kTxt, kShield, kCrest, kUpImg, kDefs): sleeve
 * shapes, the torso for each neck and fit, a pattern's color zones (the studio's templates), lettering in a library
 * font, the crest (an approved logo, an upload or a placeholder shield), an uploaded logo and the shading. Pure.
 */
export type KitDraw = { fonts: Font[]; ups: BUpload[]; uid: string };
/** A library font by name (Montserrat, else the first, when it isn't in the library). */
const fontOf = (fonts: Font[], name: string): Partial<Font> | undefined => fonts.find((f) => f.id === name) ?? fonts.find((f) => f.id === 'Montserrat') ?? fonts[0];
type Sleeve = { d: string; A: [number, number]; B: [number, number]; u: [number, number]; w: number; bb: [number, number, number, number] };
export const KSL: Record<'short' | 'shortW' | 'long', Sleeve> = {
  short: { d: 'M276,28 C298,33 314,44 324,60 L346,108 L301,127 L282,92 Z', A: [346, 108], B: [301, 127], u: [0.416, 0.909], w: 9, bb: [276, 26, 72, 104] },
  shortW: { d: 'M276,28 C297,33 311,43 320,58 L338,98 L298,114 L282,92 Z', A: [338, 98], B: [298, 114], u: [0.42, 0.907], w: 8, bb: [276, 26, 64, 90] },
  long: { d: 'M276,28 C298,33 314,44 322,62 L346,222 L316,228 L283,100 Z', A: [346, 222], B: [316, 228], u: [0.148, 0.989], w: 12, bb: [276, 26, 72, 204] },
};

export function kTorso(s: Sel, back: boolean) {
  const w = s.fit === 'womens';
  const nk = back ? 'Q200,26 230,16' : s.cut === 'vneck' ? 'L200,50 L230,16' : s.cut === 'polo' ? 'Q200,36 230,16' : 'Q200,44 230,16';
  return `M170,16 ${nk} L276,28 L282,92 ${w ? 'C271,146 270,178 280,234' : 'L280,234'} Q200,242 120,234 ${w ? 'C130,178 129,146 118,92' : 'L118,92'} L124,28 Z`;
}

/** A pattern's zones on a W × H panel drawn 100 wide, in the kit's colors (zones in `drop` left out). */
export const kZones = (t: string, p: number, W: number, H: number, panel: string, C: Zones, drop: string[] = []) => {
  const z = tplGen(t, 100, (100 * H) / W, panel, p);
  return KIT_ZONES.filter((k) => z[k] && !drop.includes(k))
    .map((k) => `<g fill="${C[k]}" style="color:${C[k]}">${z[k]}</g>`)
    .join('');
};

type TxtOpt = { font?: string; fill: string; stroke?: string | null; sw?: number; ls?: number; max?: number; k?: number; rot?: number };
/** One line of lettering, condensed to `max` wide when its estimate is wider. */
export function kTxt(fonts: Font[], x: number, y: number, t: string, fs: number, o: TxtOpt) {
  const f = fontOf(fonts, o.font || 'Saira Condensed');
  const est = String(t).length * fs * (o.k || 0.56);
  const tl = o.max && est > o.max ? ` textLength="${o.max}" lengthAdjust="spacingAndGlyphs"` : '';
  const stroke = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}" stroke-linejoin="round" paint-order="stroke"` : '';
  const fam = esc(String(f?.css ?? 'Arial, sans-serif').replace(/"/g, "'"));
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-weight="${f?.weight ?? 700}" font-style="${f?.style === 'italic' ? 'italic' : 'normal'}" font-size="${fs}" fill="${o.fill}"${stroke}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''}${tl}>${esc(t)}</text>`;
}

export function kShield(cx: number, cy: number, sz: number, bg: string, fg: string, t: string) {
  const d = `M${cx},${cy - sz * 0.5} L${cx + sz * 0.42},${cy - sz * 0.36} L${cx + sz * 0.42},${cy + sz * 0.05} Q${cx + sz * 0.42},${cy + sz * 0.38} ${cx},${cy + sz * 0.52} Q${cx - sz * 0.42},${cy + sz * 0.38} ${cx - sz * 0.42},${cy + sz * 0.05} L${cx - sz * 0.42},${cy - sz * 0.36} Z`;
  return `<path d="${d}" fill="${bg}" stroke="${fg}" stroke-width="${(sz * 0.05).toFixed(2)}"/><text x="${cx}" y="${(cy + sz * 0.1).toFixed(1)}" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="${(sz * (t.length > 3 ? 0.19 : 0.27)).toFixed(1)}" fill="${fg}">${esc(t)}</text>`;
}

const img = (src: string, x: number, y: number, w: number, h: number) => `<image href="${esc(src)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
const upOf = (ups: BUpload[], id: unknown) => ups.find((u) => u.id === id && u.src);

/** The crest on the left chest: an approved logo (its link), their upload, or a placeholder shield until there's one. */
export function kCrest(s: Sel, cx: number, cy: number, sz: number, ups: BUpload[]) {
  if (s.crest === 'none') return '';
  if (s.crest === 'up') {
    const u = upOf(ups, s.crestUp);
    return u ? img(u.src, cx - sz / 2, cy - sz / 2, sz, sz) : kShield(cx, cy, sz, '#F4F2EC', '#111111', 'CREST');
  }
  const src = typeof s.crestA === 'string' && /^(https:|data:image\/|\/)/.test(s.crestA) ? s.crestA : '';
  return src ? img(src, cx - sz / 2, cy - sz / 2, sz, sz) : kShield(cx, cy, sz, '#111111', '#DCBD7D', 'FC');
}

/** An uploaded sponsor logo, or a LOGO placeholder until it's in. */
export function kUpImg(ups: BUpload[], id: unknown, x: number, y: number, w: number, h: number) {
  const u = upOf(ups, id);
  if (u) return img(u.src, x, y, w, h);
  return `<rect x="${x + w * 0.1}" y="${y + h * 0.2}" width="${w * 0.8}" height="${h * 0.6}" rx="3" fill="#F4F2EC" stroke="#111" stroke-width=".8"/><text x="${x + w / 2}" y="${y + h * 0.58}" text-anchor="middle" font-family="Montserrat,Arial" font-weight="800" font-size="${Math.min(10, h * 0.3)}" fill="#111">LOGO</text>`;
}

const grad = (id: string, stops: [number, string, number][]) => `<linearGradient id="${id}" x1="0" x2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const kDefs = (id: (x: string) => string) =>
  `<defs><pattern id="${id('m')}" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill="#000" opacity=".08"/></pattern>` +
  `<pattern id="${id('ph')}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="10" height="10" fill="#E9E6DF"/><rect width="5" height="10" fill="#DCD8CE"/></pattern>` +
  grad(id('sh'), [[0, '#000', 0.22], [0.2, '#000', 0], [0.5, '#fff', 0.06], [0.8, '#000', 0], [1, '#000', 0.2]]) +
  grad(id('sl'), [[0, '#000', 0.16], [0.5, '#fff', 0.08], [1, '#000', 0.14]]) +
  grad(id('sh2'), [[0, '#000', 0.2], [0.25, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.18]]) +
  grad(id('sh3'), [[0, '#000', 0.18], [0.45, '#fff', 0.07], [1, '#000', 0.16]]) +
  '</defs>';
