import { clpHolidays, deliveryNow } from './wsDelivery';

/**
 * Business days for delivery dates: no weekends or holidays (CLP's own once it has saved Delivery Dates, else the US
 * federal ones), and the day an order starts (orders after the cut-off, Eastern time, start the next business day).
 */

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** A calendar day at noon (adding days never trips over a clock change). */
export const day = (y: number, m: number, d: number) => new Date(y, m, d, 12);
export const fromIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return day(y, m - 1, d);
};

/** The n-th weekday of a month (n = -1: the last). */
function nthWeekday(y: number, m: number, weekday: number, n: number) {
  if (n < 0) {
    const last = day(y, m + 1, 0);
    return day(y, m, last.getDate() - ((last.getDay() - weekday + 7) % 7));
  }
  return day(y, m, 1 + ((weekday - day(y, m, 1).getDay() + 7) % 7) + (n - 1) * 7);
}
/** A fixed-date holiday on a weekend is kept the Friday before or the Monday after. */
const observed = (d: Date) => (d.getDay() === 6 ? day(d.getFullYear(), d.getMonth(), d.getDate() - 1) : d.getDay() === 0 ? day(d.getFullYear(), d.getMonth(), d.getDate() + 1) : d);

/** The US federal holidays carriers and makers close for, as observed (the design's Delivery dates list). */
export function holidaysOf(y: number): string[] {
  return [
    observed(day(y, 0, 1)),
    nthWeekday(y, 0, 1, 3),
    nthWeekday(y, 1, 1, 3),
    nthWeekday(y, 4, 1, -1),
    observed(day(y, 5, 19)),
    observed(day(y, 6, 4)),
    nthWeekday(y, 8, 1, 1),
    observed(day(y, 10, 11)),
    nthWeekday(y, 10, 4, 4),
    observed(day(y, 11, 25)),
  ].map(isoDay);
}
const cache = new Map<number, Set<string>>();
const federal = (y: number) => {
  if (!cache.has(y)) cache.set(y, new Set([...holidaysOf(y), ...holidaysOf(y + 1)]));
  return cache.get(y)!;
};
/** CLP's own holidays once it has saved Delivery Dates, else the federal ones. */
export const isBusinessDay = (d: Date) => d.getDay() > 0 && d.getDay() < 6 && !(clpHolidays() ?? federal(d.getFullYear())).has(isoDay(d));
export function addBusinessDays(from: Date, n: number) {
  const d = day(from.getFullYear(), from.getMonth(), from.getDate());
  for (let k = 0; k < n; ) {
    d.setDate(d.getDate() + 1);
    if (isBusinessDay(d)) k++;
  }
  return d;
}
export const onOrAfter = (d: Date) => (isBusinessDay(d) ? d : addBusinessDays(d, 1));

/** Orders in by 2 pm Eastern (or CLP's saved cut-off) on a business day start that day, later ones the next business day. */
const CUTOFF_HOUR_ET = 14;
export const cutoffHour = () => deliveryNow()?.cut ?? CUTOFF_HOUR_ET;
/** The cut-off as words ("2 pm"). */
export const cutoffWords = () => `${cutoffHour() % 12 || 12} ${cutoffHour() < 12 ? 'am' : 'pm'}`;
export function startDay(now: Date) {
  const et = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now);
  const part = (t: string) => Number(et.find((p) => p.type === t)?.value);
  const today = day(part('year'), part('month') - 1, part('day'));
  return isBusinessDay(today) && part('hour') < cutoffHour() ? today : addBusinessDays(today, 1);
}

/** Today's cut-off (2 pm in New York unless CLP set another hour) as a moment, or null once it has passed or today isn't a business day. */
export function cutoffToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now);
  const at = (t: string) => Number(parts.find((x) => x.type === t)?.value);
  const minutes = cutoffHour() * 60 - (at('hour') * 60 + at('minute'));
  // Before the cut-off on a business day, the order starts today.
  if (minutes <= 0 || isoDay(startDay(now)) !== isoDay(new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' })))) return null;
  return new Date(now.getTime() + minutes * 60_000);
}

export const calendarDays = (a: Date, b: Date) => Math.round((day(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - day(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 864e5);
export const businessBetween = (a: Date, b: Date) => {
  let n = 0;
  for (let d = day(a.getFullYear(), a.getMonth(), a.getDate()); d < b; d = addBusinessDays(d, 1)) if (addBusinessDays(d, 1) <= b) n++;
  return n;
};

/** Ground takes longer in the holiday season: CLP's saved days and window, else a day Nov 20 – Dec 24. */
export function peakAdd(d: Date) {
  const md = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const saved = deliveryNow();
  if (saved) return saved.peak && md >= saved.peak[0] && md <= saved.peak[1] ? saved.peak[2] : 0;
  return md >= '11-20' && md <= '12-24' ? 1 : 0;
}

/** The day work can start: back-ordered items wait until they're back, made to measure waits for everyone's measurements. */
export function startFor(item: { back?: string; measure?: number }, now: Date) {
  let start = startDay(now);
  if (item.back && /^\d{4}-\d{2}-\d{2}$/.test(item.back)) {
    const back = onOrAfter(fromIso(item.back));
    if (back > start) start = back;
  }
  const measured = item.measure ? addBusinessDays(start, item.measure) : null;
  return { start: measured ?? start, measured };
}
