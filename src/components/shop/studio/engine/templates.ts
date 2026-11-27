import type { Zone } from './types';
import { circ, n2, poly, rect, rng } from './svg';

/**
 * Full-wrap templates (the design's d3TplGen): each of the 12 patterns drawn on a panel of any size, in four color
 * zones (Primary, Secondary, Accent, Trim). Body panels, sleeves and collars get their own version; the back panel is
 * the front mirrored; `p` is the scale (0 regular, 1 fine, 2 bold). Seeded, so a pattern draws the same every time.
 */
export const ZONES: Zone[] = ['Primary', 'Secondary', 'Accent', 'Trim'];
/** A jersey's outline for template previews. */
export const SILHOUETTE = 'M34 8 22 12 6 26l8 14 10-5v59h52V35l10 5 8-14-16-14-12-4q-16 10-32 0z';
const memo: Record<string, Record<Zone, string>> = {};

export function tplGen(t: string, W: number, H: number, panel: string, p: number): Record<Zone, string> {
  const key = [t, n2(W), n2(H), panel, p].join('|');
  if (memo[key]) return memo[key];
  const n = String(panel).toLowerCase();
  const kind = /collar|cuff|neck/.test(n) ? 'collar' : /sleeve/.test(n) ? 'sleeve' : 'body';
  const back = /back/.test(n);
  const right = /right/.test(n);
  const z: Record<Zone, string> = { Primary: rect(0, 0, W, H), Secondary: '', Accent: '', Trim: '' };
  const pk = [0, 1, 2].indexOf(+p) < 0 ? 0 : +p;
  const pick = <T>(a: T[]) => a[pk];
  const mx = (x: number) => (back ? W - x : x);
  const R = rng(t.length * 97 + pk * 13 + (back ? 5 : 0));
  if (kind === 'collar') {
    z.Primary = '';
    z.Trim = rect(0, 0, W, H);
    z.Accent = rect(0, H * 0.72, W, H * 0.1);
    return (memo[key] = z);
  }
  if (kind === 'sleeve') {
    z.Trim = rect(0, H * 0.86, W, H * 0.14);
    z.Accent = rect(0, H * 0.8, W, H * 0.03);
  } else z.Trim = rect(0, H * 0.965, W, H * 0.035);
  if (t === 'hoops') {
    const k = pick([6, 9, 4]);
    const bh = H / (2 * k);
    let s = '';
    let a = '';
    for (let i = 0; i < k; i++) {
      const y = (2 * i + 1) * bh;
      s += rect(0, y, W, bh);
      a += rect(0, y + bh, W, Math.min(0.8, bh * 0.12));
    }
    z.Secondary = s;
    z.Accent += a;
  } else if (t === 'pins') {
    const k = pick([14, 20, 9]);
    let s = '';
    let a = '';
    for (let i = 0; i < k; i++) {
      const x = ((i + 0.5) * W) / k;
      if (i % 4 === 2) a += rect(x - 1.2, 0, 2.4, H);
      else s += rect(x - 0.5, 0, 1, H);
    }
    z.Secondary = s;
    z.Accent += a;
  } else if (t === 'sash') {
    if (kind === 'sleeve') z.Secondary = rect(0, H * 0.5, W, H * 0.16);
    else {
      const th = W * pick([0.22, 0.15, 0.3]);
      const a = H * 0.06;
      const b = H * 0.72;
      const P = (pts: [number, number][]) => poly(pts.map((q) => [mx(q[0]), q[1]]));
      z.Secondary = P([[0, a], [W, b], [W, b + th], [0, a + th]]);
      z.Accent += P([[0, a - 2], [W, b - 2], [W, b], [0, a]]) + P([[0, a + th], [W, b + th], [W, b + th + 2], [0, a + th + 2]]);
    }
  } else if (t === 'chev') {
    const th = H * pick([0.1, 0.07, 0.14]) * (kind === 'sleeve' ? 1.6 : 1);
    const y0 = kind === 'sleeve' ? H * 0.1 : H * 0.14;
    const y1 = y0 + (kind === 'sleeve' ? H * 0.25 : W * 0.32);
    z.Secondary = poly([[0, y0], [W / 2, y1], [W, y0], [W, y0 + th], [W / 2, y1 + th], [0, y0 + th]]);
    const o = th + 2.5;
    z.Accent += poly([[0, y0 + o], [W / 2, y1 + o], [W, y0 + o], [W, y0 + o + 1.4], [W / 2, y1 + o + 1.4], [0, y0 + o + 1.4]]);
  } else if (t === 'halves' || t === 'quarters') {
    const pw = pick([1.2, 0.8, 2]);
    if (kind === 'sleeve') {
      if (right) z.Secondary = rect(0, 0, W, H * 0.86);
    } else if (t === 'halves') {
      z.Secondary = back ? rect(0, 0, W / 2, H) : rect(W / 2, 0, W / 2, H);
      z.Accent += rect(W / 2 - pw / 2, 0, pw, H);
    } else {
      z.Secondary = back ? rect(0, 0, W / 2, H / 2) + rect(W / 2, H / 2, W / 2, H / 2) : rect(W / 2, 0, W / 2, H / 2) + rect(0, H / 2, W / 2, H / 2);
      z.Accent += rect(W / 2 - pw / 2, 0, pw, H) + rect(0, H / 2 - pw / 2, W, pw);
    }
  } else if (t === 'fade') {
    const k = pick([16, 22, 11]);
    const c = W / k;
    const fh = H * (kind === 'sleeve' ? 0.8 : 0.66);
    let s = '';
    let row = 0;
    for (let y = H - c / 2; y > H - fh; y -= c * 0.87, row++) {
      const tt = (H - y) / fh;
      const r = c * 0.56 * (1 - tt);
      if (r < 0.3) break;
      for (let x = row % 2 ? c : c / 2; x < W + c; x += c) s += circ(x, y, r);
    }
    z.Secondary = s;
    z.Accent += rect(0, H - fh - 1.5, W, 0.9);
  } else if (t === 'side') {
    const pw = pick([1.4, 1, 2.2]);
    if (kind === 'sleeve') {
      z.Secondary = rect(W * 0.42, 0, W * 0.16, H * 0.86);
      z.Accent += rect(W * 0.42 - pw, 0, pw, H * 0.86) + rect(W * 0.58, 0, pw, H * 0.86);
    } else {
      const L: [number, number][] = [[0, H * 0.1], [W * 0.17, H * 0.16], [W * 0.13, H], [0, H]];
      z.Secondary = poly(L) + poly(L.map((q) => [W - q[0], q[1]]));
      const pL: [number, number][] = [[W * 0.17, H * 0.16], [W * 0.17 + pw, H * 0.16], [W * 0.13 + pw, H], [W * 0.13, H]];
      z.Accent += poly(pL) + poly(pL.map((q) => [W - q[0], q[1]]));
    }
  } else if (t === 'yoke') {
    const pw = pick([1.2, 0.8, 2]);
    if (kind === 'sleeve') {
      z.Secondary = rect(0, 0, W, H * 0.28);
      z.Accent += rect(0, H * 0.28, W, pw);
    } else {
      const y = H * 0.17;
      const q = H * 0.27;
      z.Secondary = `<path d="M0 0H${n2(W)}V${n2(y)}Q${n2(W / 2)} ${n2(q)} 0 ${n2(y)}Z"/>`;
      z.Accent += `<path d="M0 ${n2(y + 2)}Q${n2(W / 2)} ${n2(q + 2)} ${n2(W)} ${n2(y + 2)}" fill="none" stroke="currentColor" stroke-width="${pw}"/>`;
    }
  } else if (t === 'brush') {
    const m = pick([1, 0.7, 1.4]);
    let s = '';
    let a = '';
    for (let k = 0; k < 3; k++) {
      const ya = H * (0.28 + 0.26 * k);
      const yb = H * (0.06 + 0.26 * k);
      const wk = Math.max(3, H * [0.06, 0.09, 0.05][k] * m * (kind === 'sleeve' ? 1.8 : 1));
      const top: [number, number][] = [];
      const bot: [number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const x = -4 + ((W + 8) * i) / 16;
        const yl = ya + ((yb - ya) * i) / 16;
        top.push([mx(x), yl - (wk / 2) * (0.55 + 0.9 * R())]);
        bot.unshift([mx(x), yl + (wk / 2) * (0.55 + 0.9 * R())]);
      }
      s += poly(top.concat(bot));
      for (let j = 0; j < 6; j++) {
        const x = R() * W;
        const yl = ya + ((yb - ya) * x) / W + (R() - 0.5) * wk * 3;
        a += circ(mx(x), yl, 0.4 + R() * 1.3);
      }
    }
    z.Secondary = s;
    z.Accent += a;
  } else if (t === 'shards') {
    const k = pick([10, 16, 6]);
    const sz = pick([1, 0.7, 1.45]);
    let s = '';
    let a = '';
    const tri = (big: boolean) => {
      const tt = R();
      const cx = W * tt + (R() - 0.5) * W * 0.3;
      const cy = H * (1 - tt) + (R() - 0.5) * H * 0.2;
      const r = Math.min(W, H) * (big ? 0.12 + 0.18 * R() : 0.05 + 0.07 * R()) * sz;
      const a0 = R() * 6.28;
      return poly(
        [0, 1, 2].map((i) => {
          const an = a0 + i * 2.1 + (R() - 0.5) * 0.8;
          return [cx + r * Math.cos(an), cy + r * Math.sin(an)] as [number, number];
        }),
      );
    };
    for (let i = 0; i < k; i++) s += tri(true);
    for (let i = 0; i < Math.ceil(k * 0.7); i++) a += tri(false);
    z.Secondary = s;
    z.Accent += a;
  } else if (t === 'camo') {
    const m = pick([1, 0.7, 1.4]);
    let s = '';
    let a = '';
    const blob = (r: number) => {
      const cx = R() * W;
      const cy = R() * H;
      let o = '';
      for (let i = 0; i < 3; i++) o += circ(cx + (R() - 0.5) * r * 1.4, cy + (R() - 0.5) * r * 1.4, r * (0.6 + R() * 0.5));
      return o;
    };
    const area = (W * H) / (100 * 136);
    for (let i = 0; i < Math.round((16 * area) / m + 2); i++) s += blob(W * 0.07 * m);
    for (let i = 0; i < Math.round((14 * area) / m + 2); i++) a += blob(W * 0.035 * m);
    z.Secondary = s;
    z.Accent += a;
  }
  return (memo[key] = z);
}

/** A template's tile (the Templates panel and AI options): its pattern on a jersey outline, in its colors. */
export function tplPreview(t: string, p: number, cols: Record<Zone, string>) {
  const z = tplGen(t, 100, 100, 'Front', p);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="d3clip"><path d="${SILHOUETTE}"/></clipPath></defs><g clip-path="url(#d3clip)">${ZONES.map((k) => (z[k] ? `<g fill="${cols[k]}" style="color:${cols[k]}">${z[k]}</g>` : '')).join('')}</g><path d="${SILHOUETTE}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="1"/></svg>`;
}

/** One template zone as a layer's picture (`vh`: the panel's height for a width of 100). */
export const tplZoneSvg = (t: string, p: number, z: Zone, panel: string, vh: number, fill: string) => `<svg viewBox="0 0 100 ${n2(vh)}" preserveAspectRatio="none"><g fill="${fill}" style="color:${fill}">${tplGen(t, 100, vh, panel, p)[z] || ''}</g></svg>`;
