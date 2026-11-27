import type { El, Font } from './types';
import { esc, hash, hex, n2 } from './svg';

/**
 * The studio's text (the design's d3Text): one markup for the canvas, the preview and the SVG print file. A line on an
 * arc (a curved path), stacked lines sized to the same width, an outline, a second outline and a drop shadow drawn as
 * layers under the fill, a script swoosh tail, letter spacing, height stretch and width condensing. Measured with the
 * browser's canvas in the real font (a fallback width per font until it has loaded).
 */
const ALIAS: Record<string, string> = { 'Varsity block': 'Graduate', 'Classic serif': 'Playfair Display', 'Clean sans': 'Inter', Script: 'Kaushan Script' };
export const fontOf = (fonts: Font[], name?: string) => fonts.find((f) => f.id === (ALIAS[name ?? ''] || name)) ?? fonts.find((f) => f.id === 'Montserrat') ?? fonts[0];

let canvas: CanvasRenderingContext2D | null = null;
let widths: Record<string, number> = {};
let cache: Record<string, TextSvg> = {};
/** Fonts finished loading: measure again (a width measured in the fallback font was wrong). */
export const forgetMeasures = () => ((widths = {}), (cache = {}));

/** A line's width at font size 1 (in ems). */
function measure(f: Font, t: string) {
  const k = `${f.id}|${t}`;
  if (widths[k] != null) return widths[k];
  if (!canvas && typeof document !== 'undefined') canvas = document.createElement('canvas').getContext('2d');
  let w = 0;
  if (canvas) {
    canvas.font = `${f.style} ${f.weight} 100px ${f.css}`;
    w = canvas.measureText(t).width / 100;
  }
  if (!w) w = [...t].length * f.width;
  return (widths[k] = w);
}

/** A word's width at font size 1 (in ems), in the named font. */
export const measureEm = (fonts: Font[], name: string, t: string) => measure(fontOf(fonts, name), t);

export type TextSvg = { svg: string; W: number; H: number; cap: number; ct: number; cb: number; lines: number };

export function textSvg(e: El, fonts: Font[]): TextSvg {
  const key = [e.text, e.font, e.fill, e.stroke, e.ow, e.ol2, e.ow2, e.sh, e.arc, e.sy, e.ls, e.tail, e.stack, e.sx].join('|');
  if (cache[key]) return cache[key];
  if (Object.keys(cache).length > 600) cache = {};
  const f = fontOf(fonts, e.font);
  const fs = 100;
  const sy = Math.max(0.6, Math.min(1.8, e.sy || 1));
  const ls = +(e.ls ?? 0) || 0;
  const col = hex(e.fill, '#FFFFFF');
  const lines = String(e.text ?? '').split('\n').map((x) => (x.trim() ? x : ' '));
  const multi = lines.length > 1;
  const scr = f.group === 'Script';
  const asc = scr ? 0.88 : 0.8;
  const desc = scr ? 0.3 : 0.22;
  const ow = e.stroke ? +(e.ow ?? 5) || 5 : 0;
  const ow2 = e.stroke && e.ol2 ? +(e.ow2 ?? 5) || 5 : 0;
  const out = ow + ow2;
  const sd = e.sh ? 8 : 0;
  const pad = out + 4;
  const fam = f.css.replace(/"/g, "'");
  const at = `font-family="${esc(fam)}" font-weight="${esc(f.weight)}" font-style="${esc(f.style)}"`;
  const wOf = (t: string) => measure(f, t) * fs + ls * Math.max(0, [...t].length - 1);
  const layers: [string, number, number][] = [];
  if (sd) layers.push([hex(e.sh, '#111111'), out * 2, sd]);
  if (ow2) layers.push([hex(e.ol2, '#111111'), out * 2, 0]);
  if (ow) layers.push([hex(e.stroke, '#111111'), ow * 2, 0]);
  layers.push([col, 0, 0]);
  const paint = (node: (c: string, sw: number) => string) =>
    layers
      .map(([c, sw, dx]) => {
        const s = node(c, sw);
        return dx ? `<g transform="translate(${dx} ${dx})">${s}</g>` : s;
      })
      .join('');
  const st = (c: string, sw: number) => `fill="${c}"${sw ? ` stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"` : ''}`;
  let W: number, Hu: number, ct: number, cb: number;
  let defs = '';
  let tailD = '';
  let node: (c: string, sw: number) => string;
  const arc = multi ? 0 : Math.max(-100, Math.min(100, +(e.arc ?? 0) || 0));
  if (arc) {
    const t = lines[0];
    const tw = wOf(t);
    const a = arc / 100;
    const s = a * tw * 0.32;
    const hx = Math.abs(a) * fs * 0.45;
    const x0 = pad + hx;
    const x1 = x0 + tw;
    let y0: number;
    if (s > 0) {
      y0 = pad + s + fs * asc;
      Hu = y0 + fs * desc + pad + sd;
    } else {
      y0 = pad + fs * asc + Math.abs(a) * fs * 0.08;
      Hu = y0 - s + fs * desc + pad + sd + Math.abs(a) * fs * 0.1;
    }
    W = tw + 2 * pad + 2 * hx + sd;
    const id = `d3p${hash(key)}`;
    defs = `<defs><path id="${id}" d="M${n2(x0)} ${n2(y0)} Q${n2((x0 + x1) / 2)} ${n2(y0 - 2 * s)} ${n2(x1)} ${n2(y0)}" fill="none"/></defs>`;
    node = (c, sw) => `<text font-size="${fs}" ${at} ${st(c, sw)}><textPath href="#${id}" startOffset="50%" text-anchor="middle" textLength="${n2(tw)}" lengthAdjust="spacing">${esc(t)}</textPath></text>`;
    ct = (y0 - s - fs * 0.7) / Hu;
    cb = (y0 - s) / Hu;
    if (s < 0) {
      ct = (y0 - fs * 0.7) / Hu;
      cb = y0 / Hu;
    }
    if (e.tail) {
      const yb = y0 + (s < 0 ? -s : 0);
      tailD = `M${n2(x0 + tw * 0.04)} ${n2(yb + fs * 0.14)} C${n2(x0 + tw * 0.35)} ${n2(yb + fs * 0.36)} ${n2(x0 + tw * 0.75)} ${n2(yb + fs * 0.32)} ${n2(x1 + fs * 0.12)} ${n2(yb - fs * 0.04)}`;
      Hu += fs * 0.3;
      W += fs * 0.14;
    }
  } else {
    const ws = lines.map(wOf);
    const mw = Math.max(...ws, 1);
    const fz = lines.map((t, i) => (multi && e.stack ? Math.min(fs * 2.4, (fs * mw) / Math.max(1, ws[i])) : fs));
    let y = pad;
    const rows: [string, number, number, number][] = [];
    lines.forEach((t, i) => {
      y += fz[i] * asc;
      rows.push([t, fz[i], y, (ws[i] * fz[i]) / fs]);
      y += fz[i] * desc + (i < lines.length - 1 ? fz[i] * 0.04 : 0);
    });
    Hu = y + pad + sd;
    W = mw + 2 * pad + sd;
    node = (c, sw) => rows.map(([t, z, yy, tw]) => `<text x="${n2(pad + mw / 2)}" y="${n2(yy)}" font-size="${n2(z)}" text-anchor="middle" textLength="${n2(tw)}" lengthAdjust="spacing" ${at} ${st(c, sw)}>${esc(t)}</text>`).join('');
    const fm = Math.min(...fz);
    ct = (rows[0][2] - rows[0][1] * 0.7) / Hu;
    cb = rows[0][2] / Hu;
    if (multi) {
      ct = 0;
      cb = (fm * 0.7) / Hu;
    }
    if (e.tail) {
      const lr = rows[rows.length - 1];
      const tw = lr[3];
      const xs = pad + (mw - tw) / 2;
      const xe = xs + tw;
      const yb = lr[2];
      tailD = `M${n2(xs + tw * 0.04)} ${n2(yb + fs * 0.14)} C${n2(xs + tw * 0.35)} ${n2(yb + fs * 0.36)} ${n2(xs + tw * 0.75)} ${n2(yb + fs * 0.32)} ${n2(xe + fs * 0.12)} ${n2(yb - fs * 0.04)}`;
      Hu += fs * 0.3;
      W += fs * 0.14;
    }
  }
  const tailN = (c: string, sw: number) => (tailD ? `<path d="${tailD}" fill="none" stroke="${c}" stroke-width="${n2(fs * 0.075 + sw)}" stroke-linecap="round"/>` : '');
  const body = paint((c, sw) => tailN(c, sw) + node(c, sw));
  const H = Hu * sy;
  const sx = Math.max(0.5, Math.min(1, +(e.sx ?? 1) || 1));
  W *= sx;
  const svg = `<svg viewBox="0 0 ${n2(W)} ${n2(H)}" preserveAspectRatio="none" overflow="visible">${defs}<g transform="scale(${sx} ${sy})">${body}</g></svg>`;
  return (cache[key] = { svg, W, H, cap: Math.max(0.05, cb - ct), ct, cb, lines: lines.length });
}
