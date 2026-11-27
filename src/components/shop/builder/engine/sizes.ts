import type { Sel } from '../types';

/**
 * Quantities (the design's bdQty, bdSizeCounts, bdRoster): a count per size, a name list (one person per line:
 * name, size, number) read with the lines that couldn't be, or a made-to-measure team's people. Pure.
 */
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
export type RosterRow = { n: string; z: string; no: string };

export function readRoster(text: string, sizes = SIZES) {
  const rows: RosterRow[] = [];
  const bad: number[] = [];
  String(text || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 300)
    .forEach((l, i) => {
      const p = l.split(/\s*[,\t;]\s*/);
      const z = (p[1] || '').toUpperCase().replace(/^XXL$/, '2XL');
      if (p[0] && sizes.includes(z)) rows.push({ n: p[0].slice(0, 40), z, no: (p[2] || '').slice(0, 4) });
      else bad.push(i + 1);
    });
  return { rows, bad };
}

/** Pieces by size (only the sizes offered count). */
export function sizeCounts(s: Sel, sizes = SIZES): Record<string, number> {
  const c: Record<string, number> = {};
  // Made to measure: one piece per person on the team, by the size their measurements point to.
  if (s.rmode === 'mtm') for (const [z, n] of Object.entries(s.mt?.sizes ?? {})) c[z] = Math.floor(Number(n) || 0);
  else if (s.rmode === 'roster') for (const r of readRoster(String(s.roster ?? ''), sizes).rows) c[r.z] = (c[r.z] || 0) + 1;
  else for (const [z, n] of Object.entries(s.sizes ?? {})) if (Number(n) > 0 && sizes.includes(z)) c[z] = Math.floor(Number(n));
  return c;
}

export const qtyOf = (s: Sel, sizes = SIZES) => Object.values(sizeCounts(s, sizes)).reduce((a, b) => a + b, 0);
