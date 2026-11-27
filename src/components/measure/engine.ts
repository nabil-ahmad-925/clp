import type { MEntry, MField, MMode, MTemplate } from '@/content/wsMeasure';

/**
 * One person's measurements on the form (the design's mtCheck, mtCollect, mtSaveTry, mtSize, mtCm/mtIn): the same
 * checks the API makes (clp-api shared/measure-check.mjs), so people see each problem by its field before sending.
 * Values are kept in inches and pounds; centimeters and kilograms are only how they're typed. Pure.
 */
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
export const FITS = ['Slim', 'Regular', 'Relaxed'];
export type Unit = 'in' | 'cm';
export const toCm = (v: number, u: MField['u']) => (u === 'lb' ? Math.round(v * 0.4536) : Math.round(v * 25.4) / 10);
export const toIn = (v: number, u: MField['u']) => (u === 'lb' ? Math.round(v / 0.4536) : Math.round((v / 2.54) * 10) / 10);
export const unitOf = (f: MField, unit: Unit) => (unit === 'cm' ? (f.u === 'lb' ? 'kg' : 'cm') : f.u);
export const shown = (v: number | undefined, f: MField, unit: Unit) => (v == null ? '' : unit === 'cm' ? String(toCm(v, f.u)) : f.u === 'lb' || f.ftin ? String(v) : frac(v));
const on = (T: MTemplate, k: string) => Boolean(T.rules.find((r) => r.k === k)?.on);
/** A quarter inch as the design writes it: 38½, 16¼. */
export const frac = (v: number) => {
  const q = Math.round(v * 4) / 4;
  const w = Math.floor(q);
  const r = q - w;
  return (w || r === 0 ? String(w) : '') + (r === 0.25 ? '¼' : r === 0.5 ? '½' : r === 0.75 ? '¾' : '');
};
/** A value for people: 160 lb, 5 ft 10 in, 38½ in. */
export const show = (v: number, f: MField) => (f.u === 'lb' ? `${v} lb` : f.ftin ? `${Math.floor(v / 12)} ft ${frac(v % 12)} in` : `${frac(v)} in`);
export const fieldsOf = (T: MTemplate) => T.fields.filter((f) => f.on);
export const grpName = (g: 'a' | 'y') => (g === 'y' ? 'youth' : 'adult');

/** Typed text to a number ('' when empty, NaN when it isn't one): "32½", "32 1/2", "32,5" and "32 in" all read. */
export function parseValue(s: string): number | '' {
  const t = String(s ?? '')
    .trim()
    .replace(',', '.')
    .replace(/["”]|\s*(in|inches|cm|lb|kg)$/i, '')
    .trim();
  if (!t) return '';
  const F: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75 };
  let m = /^(\d+(?:\.\d+)?)?\s*([¼½¾])$/.exec(t);
  if (m) return Number(m[1] || 0) + F[m[2]];
  m = /^(\d+)\s+(\d)\/(\d)$/.exec(t);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = /^(\d)\/(\d)$/.exec(t);
  if (m) return Number(m[1]) / Number(m[2]);
  return /^\d*\.?\d+$/.test(t) ? Number(t) : NaN;
}

/** The typed values in inches and pounds (a value that isn't a number stays NaN, to be flagged). */
export function collect(T: MTemplate, typed: Record<string, string>, unit: Unit) {
  const m: Record<string, number> = {};
  for (const f of fieldsOf(T)) {
    const v = parseValue(typed[f.k] ?? '');
    if (v === '') continue;
    if (Number.isNaN(v)) m[f.k] = v;
    else {
      const x = unit === 'cm' ? toIn(v, f.u) : v;
      m[f.k] = f.u === 'lb' ? Math.round(x) : Math.round(x * 4) / 4;
    }
  }
  return m;
}

/** Errors (they block) and warnings (they ask to double-check), by field. */
export function check(T: MTemplate, m: Record<string, number>, grp: 'a' | 'y', std: string) {
  const e: Record<string, string> = {};
  const w: Record<string, string> = {};
  for (const f of fieldsOf(T)) {
    const v = m[f.k];
    if (v == null) {
      if (f.req && !std) e[f.k] = `Add the ${f.n.toLowerCase()}, e.g. ${show(f.ex, f)}. Or pick a standard size below.`;
      continue;
    }
    if (!Number.isFinite(v)) e[f.k] = f.u === 'lb' ? 'Use a whole number of pounds, like 160.' : f.ftin ? 'Use feet and inches, like 5 ft 10 in.' : 'Use a number in inches, like 38½, 38 1/2 or 38.5.';
    else {
      const [lo, hi] = f.rng[grp];
      const again = String(f.mist || f.how).replace(/\.$/, '').toLowerCase();
      if (on(T, 'rg') && (v < lo || v > hi)) e[f.k] = `${show(v, f)} is outside the usual ${grpName(grp)} range (${show(lo, f)} to ${show(hi, f)}). Measure again: ${again}.${grp === 'a' ? ' Measuring a child? Switch to Youth.' : ' Measuring an adult? Switch to Adult.'}`;
    }
  }
  if (on(T, 'cw') && m.chest && m.waist > m.chest && !e.waist) w.waist = 'Waist is bigger than chest. That’s fine for some builds, please double-check both with the tape level.';
  if (on(T, 'sh') && m.sleeve && m.height && !e.sleeve) {
    const q = m.sleeve / m.height;
    if (q < 0.42 || q > 0.52) w.sleeve = `Sleeve looks ${q < 0.42 ? 'short' : 'long'} for a height of ${Math.floor(m.height / 12)} ft ${frac(m.height % 12)} in. Measure from the center back of the neck, over the shoulder, to the wrist bone.`;
  }
  return { e, w };
}

export const sizeOf = (m: Record<string, number>) => {
  const c = Number(m.chest);
  if (!c) return '';
  return c < 34 ? 'XS' : c < 38 ? 'S' : c < 42 ? 'M' : c < 46 ? 'L' : c < 50 ? 'XL' : c < 54 ? '2XL' : c < 58 ? '3XL' : '4XL';
};

/** The form as typed: values (in the unit shown), fit, age group, standard size, adjustments. */
export type Draft = { unit: Unit; typed: Record<string, string>; fit: string; grp: 'a' | 'y'; z: string; adj: Record<string, number> };
export const draftOf = (T: MTemplate, x: Partial<MEntry>, unit: Unit): Draft => ({
  unit,
  typed: Object.fromEntries(fieldsOf(T).map((f) => [f.k, shown(x.m?.[f.k], f, unit)])),
  fit: x.fit || 'Regular',
  grp: x.grp === 'y' ? 'y' : 'a',
  z: x.z ?? '',
  adj: { ...(x.adj ?? {}) },
});
/** The same values in the other unit. */
export function switchUnit(T: MTemplate, d: Draft, unit: Unit): Draft {
  if (d.unit === unit) return d;
  const m = collect(T, d.typed, d.unit);
  return { ...d, unit, typed: Object.fromEntries(fieldsOf(T).map((f) => [f.k, Number.isFinite(m[f.k]) ? shown(m[f.k], f, unit) : (d.typed[f.k] ?? '')])) };
}

/**
 * The entry to send, or what to fix: `e` blocks, `w` asks once (send again with ack). A standard size alone is fine;
 * the adjust mode needs a size.
 */
export type Tried = { ok: true; entry: Partial<MEntry> & { ack?: boolean } } | { ok: false; e: Record<string, string>; w: Record<string, string> };
export function tryEntry(T: MTemplate, mode: MMode, d: Draft, ack: boolean): Tried {
  if (mode === 'adj') return d.z ? { ok: true, entry: { z: d.z, fit: d.fit, grp: d.grp, adj: d.adj } } : { ok: false, e: { z: 'Pick a size' }, w: {} };
  const m = collect(T, d.typed, d.unit);
  if (!Object.keys(m).length && d.z) return { ok: true, entry: { z: d.z, fit: d.fit, grp: d.grp, m: {} } };
  const { e, w } = check(T, m, d.grp, d.z);
  if (Object.keys(e).length) return { ok: false, e, w };
  if (Object.keys(w).length && !ack) return { ok: false, e, w };
  return { ok: true, entry: { m, fit: d.fit, grp: d.grp, z: d.z, ack: Object.keys(w).length > 0 } };
}
