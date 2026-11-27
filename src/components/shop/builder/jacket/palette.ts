/**
 * The varsity jacket's palette, patch spots and sleeve shape (the design's VJ_COL, VJ_SPOTS, VJ_LEFT), and the color
 * helpers its drawing uses. Pure.
 */
export const VJ_COL: [string, string][] = [
  ['Black', '#151515'], ['White', '#F4F2EC'], ['Cream', '#E8DDC2'], ['Gold', '#C9A24B'], ['Old gold', '#A88B4E'], ['Kelly green', '#1E7A45'], ['Forest', '#1D3B2A'], ['Navy', '#1C2741'],
  ['Royal', '#24479E'], ['Red', '#B0262C'], ['Maroon', '#6B1E2A'], ['Purple', '#4A2A78'], ['Orange', '#D0601C'], ['Grey', '#8C8C8A'], ['Charcoal', '#3A3A3A'],
];
export type Spot = { k: string; n: string; sh: string; lib: 'L' | 'N' | 'Y' | 'I'; chen: boolean; side: 'front' | 'back'; x: number; y: number; s: number; big?: boolean };
export const VJ_SPOTS: Spot[] = [
  { k: 'lc', n: 'Left chest letter', sh: 'Left chest', lib: 'L', chen: true, side: 'front', x: 246, y: 170, s: 66 },
  { k: 'rc', n: 'Right chest name or number', sh: 'Right chest', lib: 'N', chen: true, side: 'front', x: 154, y: 170, s: 46 },
  { k: 'ls', n: 'Left sleeve year', sh: 'Left sleeve', lib: 'Y', chen: false, side: 'front', x: 308, y: 196, s: 42 },
  { k: 'rs', n: 'Right sleeve icon', sh: 'Right sleeve', lib: 'I', chen: false, side: 'front', x: 92, y: 196, s: 42 },
  { k: 'bm', n: 'Full back mascot', sh: 'Back mascot', lib: 'I', chen: true, side: 'back', x: 200, y: 244, s: 118, big: true },
];
export const VJ_LEFT = { sl: 'M120,80 C100,84 84,96 76,118 L44,322 L96,330 L121,176 C117,140 116,108 120,80 Z', cf: 'M44,322 L96,330 L92,360 L40,352 Z' };

const HEX = /^#[0-9A-Fa-f]{6}$/;
/** A safe #RRGGBB (anything else becomes the fallback). */
export const hx = (c: unknown, fallback = '#151515') => (typeof c === 'string' && HEX.test(c) ? c : fallback);
export const lum = (h: string) => {
  const n = parseInt(hx(h).slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
/** Darker by k (0 to 1). */
export const dk = (h: string, k: number) => {
  const n = parseInt(hx(h).slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 - k))));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((x) => x.toString(16).padStart(2, '0')).join('');
};
export const colorName = (h: unknown) => VJ_COL.find((c) => c[1] === h)?.[0] ?? String(h ?? '');

/** Lines across a band between edge A (a1 to a2) and edge B (b1 to b2): the knit trim's stripes. */
export function stripeLines(n: number, a1: number[], a2: number[], b1: number[], b2: number[], c1: string, c2: string, w: number) {
  if (!n) return '';
  const L = (t: number, col: string, sw: number) => {
    const p = (u: number[], v: number[]) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    const x = p(a1, b1);
    const y = p(a2, b2);
    return `<path d="M${x[0].toFixed(1)},${x[1].toFixed(1)} L${y[0].toFixed(1)},${y[1].toFixed(1)}" stroke="${hx(col)}" stroke-width="${sw}" fill="none"/>`;
  };
  if (n === 1) return L(0.5, c1, w * 1.7);
  if (n === 2) return L(0.36, c1, w) + L(0.64, c1, w);
  return L(0.28, c1, w * 0.8) + L(0.5, c2, w * 0.8) + L(0.72, c1, w * 0.8);
}
