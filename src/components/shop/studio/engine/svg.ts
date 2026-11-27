/**
 * The studio's SVG helpers (the design's d3n, d3R, d3P, d3C, d3Rng, d3Hash, d3Lum): numbers rounded to 2 places,
 * shapes as markup, a seeded random (so patterns draw the same every time), escaping, a color's brightness. Pure.
 */
export const n2 = (n: number) => Math.round(n * 100) / 100;
export const rect = (x: number, y: number, w: number, h: number) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}"/>`;
export const poly = (pts: [number, number][]) => `<polygon points="${pts.map((p) => `${n2(p[0])},${n2(p[1])}`).join(' ')}"/>`;
export const circ = (x: number, y: number, r: number) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}"/>`;

/** A seeded random number source (mulberry32). */
export const rng = (seed: number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};

/** Text safe inside SVG or HTML markup. */
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** Only a #RRGGBB color (anything else would be markup): else the fallback. */
export const hex = (c: unknown, fallback = '#FFFFFF') => (typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c) ? c : fallback);

/** A color's relative luminance (0 black … 1 white). */
export const lum = (c: string) => {
  const m = String(c || '#fff').replace('#', '');
  if (m.length < 6) return 1;
  const v = [0, 2, 4].map((i) => parseInt(m.substr(i, 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
