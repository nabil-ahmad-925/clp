import { VJ_COL, hx } from '../jacket/palette';
import type { Zone } from '../../studio/engine/types';

/**
 * The soccer kit's colors (the design's KIT_COL, kCN, kCR, kAuto, kDist, kPick, D3WAYS, KIT_GKWAYS): the palette,
 * color names, contrast (WCAG ratio), the best-contrast ink, how far apart two colors look, and the colorways for the
 * outfield and goalkeeper kits. Pure.
 */
export type Zones = Record<Zone, string>;
export const KIT_ZONES: Zone[] = ['Primary', 'Secondary', 'Accent', 'Trim'];
export const KIT_COL: [string, string][] = [
  ...VJ_COL,
  ['Light gold', '#DCBD7D'], ['Navy blue', '#1F3A68'], ['Forest green', '#1E6B3F'], ['Wine', '#7A1F2B'], ['Brick red', '#B03A2E'],
  ['Sky blue', '#6FA8DC'], ['Sun yellow', '#E8B000'], ['Jet black', '#111111'], ['Bright white', '#FFFFFF'],
];
const WORDS: Record<string, string> = { match: 'Match trim', none: 'No outline', auto: 'Auto contrast' };
export const kCN = (h: unknown) => WORDS[String(h)] ?? KIT_COL.find((c) => c[1].toLowerCase() === String(h ?? '').toLowerCase())?.[0] ?? 'Custom';

const rgb = (h: string) => {
  const n = parseInt(hx(h, '#000000').slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rl = (h: string) => {
  const f = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = rgb(h);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
/** Contrast ratio, 1 to 21. */
export const kCR = (a: string, b: string) => {
  const x = rl(a);
  const y = rl(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** Black or white, whichever reads better on bg. */
export const kAuto = (bg: string) => (kCR(bg, '#111111') >= kCR(bg, '#FFFFFF') ? '#111111' : '#FFFFFF');
/** How different two colors look (a weighted RGB distance). */
export const kDist = (a: string, b: string) => {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  const rm = (r1 + r2) / 2;
  return Math.sqrt((2 + rm / 256) * (r1 - r2) ** 2 + 4 * (g1 - g2) ** 2 + (2 + (255 - rm) / 256) * (b1 - b2) ** 2);
};
/** The first of L that reads on bg (3:1), else black or white. */
export const kPick = (bg: string, L: string[]) => L.find((c) => kCR(bg, c) >= 3) ?? kAuto(bg);

export const KIT_WAYS: [string, Zones][] = [
  ['Club black & gold', { Primary: '#111111', Secondary: '#DCBD7D', Accent: '#FFFFFF', Trim: '#DCBD7D' }],
  ['Away white', { Primary: '#FFFFFF', Secondary: '#111111', Accent: '#DCBD7D', Trim: '#111111' }],
  ['Navy & gold', { Primary: '#1F3A68', Secondary: '#DCBD7D', Accent: '#FFFFFF', Trim: '#DCBD7D' }],
  ['Maroon & white', { Primary: '#7A1F2B', Secondary: '#FFFFFF', Accent: '#DCBD7D', Trim: '#FFFFFF' }],
  ['Forest & gold', { Primary: '#1E6B3F', Secondary: '#DCBD7D', Accent: '#111111', Trim: '#111111' }],
  ['Red & black', { Primary: '#B03A2E', Secondary: '#111111', Accent: '#FFFFFF', Trim: '#111111' }],
];
export const KIT_GK0: Zones = { Primary: '#E8B000', Secondary: '#111111', Accent: '#FFFFFF', Trim: '#111111' };
export const KIT_GKWAYS: [string, Zones][] = [
  ['Sun yellow', KIT_GK0],
  ['Sky blue', { Primary: '#6FA8DC', Secondary: '#1F3A68', Accent: '#FFFFFF', Trim: '#1F3A68' }],
  ['Orange', { Primary: '#D0601C', Secondary: '#111111', Accent: '#FFFFFF', Trim: '#111111' }],
  ['Kelly green', { Primary: '#1E7A45', Secondary: '#FFFFFF', Accent: '#111111', Trim: '#FFFFFF' }],
  ['Purple', { Primary: '#4A2A78', Secondary: '#DCBD7D', Accent: '#FFFFFF', Trim: '#DCBD7D' }],
  ['Grey', { Primary: '#8C8C8A', Secondary: '#111111', Accent: '#FFFFFF', Trim: '#111111' }],
];

/** Four safe zone colors (a saved or sent value that isn't one falls back to the default colorway). */
export const zonesOf = (v: unknown, fallback: Zones): Zones => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return Object.fromEntries(KIT_ZONES.map((z) => [z, hx(o[z], fallback[z])])) as Zones;
};
