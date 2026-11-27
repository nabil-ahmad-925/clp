import type { Library, Zone } from './types';

/**
 * Describe-it options (the design's d3AiGen): templates whose keywords match the words (then the chosen styles'
 * favorites), colors named in the words plus the picked ones (black, gold, white fill the rest), four colorways from
 * them and a scale for the first style. Made from the template parts, so every option stays layered. Pure.
 */
export type AiOption = { t: string; p: number; cols: Record<Zone, string> };
export type AiAsk = { q: string; st: string[]; cols: string[] };

export function aiOptions(lib: Library, a: AiAsk): AiOption[] {
  const q = a.q.toLowerCase();
  const ids: string[] = [];
  const add = (id: string) => id && lib.templates.some((t) => t.id === id) && !ids.includes(id) && ids.push(id);
  lib.ai.keywords.forEach(([re, , id]) => new RegExp(re).test(q) && add(id));
  (a.st.length ? a.st : ['bold']).forEach((s) => (lib.ai.styles[s] ?? []).forEach(add));
  const cs: string[] = [];
  Object.entries(lib.ai.colorNames).forEach(([k, hex]) => new RegExp(`\\b${k}\\b`).test(q) && !cs.includes(hex) && cs.push(hex));
  a.cols.forEach((c) => !cs.includes(c) && cs.push(c));
  ['#111111', '#DCBD7D', '#FFFFFF'].forEach((c) => cs.length < 3 && !cs.includes(c) && cs.push(c));
  const [x, y, z] = cs;
  const ways = [
    [x, y, z, y],
    [y, x, z, x],
    [x, z, y, z],
    [z === x ? y : z, x, y, x],
  ];
  const p0 = ({ bold: 2, classic: 0, modern: 1, retro: 0 } as Record<string, number>)[a.st[0]] ?? 0;
  return ids.slice(0, 4).map((t, i) => ({ t, p: i === 0 ? p0 : [0, 2, 1][i - 1], cols: { Primary: ways[i][0], Secondary: ways[i][1], Accent: ways[i][2], Trim: ways[i][3] } }));
}
