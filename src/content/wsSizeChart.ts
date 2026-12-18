/**
 * A product's size chart as the site gets it (clp-api shared/size-chart.ts, set in CLP's product editor or read from the
 * supplier's page): the garment's measurements per size, in inches or centimeters. The page shows it either way, so a
 * value is converted here. Pure, so it's checked without a browser.
 */
export type SizeUnit = 'in' | 'cm';
export type SizeRow = { name: string; how: string; values: string[] };
export type SizeChart = { unit: SizeUnit; sizes: string[]; rows: SizeRow[]; how: string; note: string };

const CM_PER_IN = 2.54;
const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };

/** "28", "28.5", "28 1/2" or "28½" as a number (NaN: not one). */
export function amountOf(s: string): number {
  const m = s.trim().match(/^(\d+(?:\.\d+)?)(?:\s?(?:(\d)\/(\d{1,2})|([½¼¾⅛⅜⅝⅞])))?$/);
  if (!m) return NaN;
  const part = m[2] ? Number(m[2]) / Number(m[3]) : m[4] ? FRACTIONS[m[4]]! : 0;
  return Number(m[1]) + part;
}

/** One decimal at most ("71.1", "26"). */
const short = (n: number) => String(Math.round(n * 10) / 10);

/** A value in the unit asked for: each end of a range converted, as it is when it's already in that unit or can't be read. */
export function shownValue(value: string, from: SizeUnit, to: SizeUnit): string {
  if (!value || from === to) return value;
  const ends = value.split('–');
  const nums = ends.map(amountOf);
  if (nums.some((n) => Number.isNaN(n))) return value;
  return nums.map((n) => short(to === 'cm' ? n * CM_PER_IN : n / CM_PER_IN)).join('–');
}

/** Whether there's a chart worth showing: sizes and a measurement with a value. */
export const hasChart = (c: SizeChart | undefined | null): c is SizeChart => Boolean(c?.sizes.length && c.rows.some((r) => r.values.some(Boolean)));

/** How to measure, one line a measurement that says it. */
export const howLines = (c: SizeChart) => c.rows.filter((r) => r.how).map((r) => ({ name: r.name, how: r.how }));
