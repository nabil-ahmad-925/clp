import type { WsItem } from './wholesale';

/**
 * When a Wholesale item would arrive: the cards' "Arrives in about 2–4 weeks" and the product page's Delivery dates
 * (proof, production, ships, arrives). Until CLP's delivery dates (each item's route, maker time standards, ship-from
 * places) come with the catalog, it's read from what the catalog has: the item's lead time, a free proof for anything
 * decorated, business days (no weekends or US federal holidays; orders after 2 pm ET start the next business day) and
 * ground transit from Massachusetts by ZIP or state. No lead time to read: the date is confirmed on the quote. Pure.
 */

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** A calendar day at noon (adding days never trips over a clock change). */
const day = (y: number, m: number, d: number) => new Date(y, m, d, 12);
const fromIso = (iso: string) => {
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
const holidays = (y: number) => {
  if (!cache.has(y)) cache.set(y, new Set([...holidaysOf(y), ...holidaysOf(y + 1)]));
  return cache.get(y)!;
};
export const isBusinessDay = (d: Date) => d.getDay() > 0 && d.getDay() < 6 && !holidays(d.getFullYear()).has(isoDay(d));
export function addBusinessDays(from: Date, n: number) {
  const d = day(from.getFullYear(), from.getMonth(), from.getDate());
  for (let k = 0; k < n; ) {
    d.setDate(d.getDate() + 1);
    if (isBusinessDay(d)) k++;
  }
  return d;
}
const onOrAfter = (d: Date) => (isBusinessDay(d) ? d : addBusinessDays(d, 1));

/** Orders in by 2 pm Eastern on a business day start that day, later ones the next business day. */
export const CUTOFF_HOUR_ET = 14;
export function startDay(now: Date) {
  const et = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now);
  const part = (t: string) => Number(et.find((p) => p.type === t)?.value);
  const today = day(part('year'), part('month') - 1, part('day'));
  return isBusinessDay(today) && part('hour') < CUTOFF_HOUR_ET ? today : addBusinessDays(today, 1);
}

/** Today's cut-off (2 pm in New York) as a moment, or null once it has passed or today isn't a business day. */
export function cutoffToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now);
  const at = (t: string) => Number(parts.find((x) => x.type === t)?.value);
  const minutes = CUTOFF_HOUR_ET * 60 - (at('hour') * 60 + at('minute'));
  // Before the cut-off on a business day, the order starts today.
  if (minutes <= 0 || isoDay(startDay(now)) !== isoDay(new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' })))) return null;
  return new Date(now.getTime() + minutes * 60_000);
}

/** Ground business days from Massachusetts by the ZIP's first three digits (the design's transit zones). */
const ZONES: [string, string, number][] = [
  ['010', '029', 1],
  ['030', '149', 2],
  ['150', '199', 3],
  ['200', '399', 4],
  ['400', '799', 5],
  ['800', '899', 6],
  ['900', '999', 7],
];
/** A state's first ZIP digits, for a place typed as a city and state. */
const STATE_ZIP: Record<string, string> = {
  AL: '350', AK: '995', AZ: '850', AR: '716', CA: '900', CO: '800', CT: '060', DE: '197', DC: '200', FL: '320', GA: '300', HI: '967', ID: '832', IL: '600', IN: '460', IA: '500', KS: '660', KY: '400', LA: '700', ME: '039', MD: '206', MA: '010', MI: '480', MN: '550', MS: '386', MO: '630', MT: '590', NE: '680', NV: '889', NH: '030', NJ: '070', NM: '870', NY: '100', NC: '270', ND: '580', OH: '430', OK: '730', OR: '970', PA: '150', PR: '006', RI: '028', SC: '290', SD: '570', TN: '370', TX: '750', UT: '840', VT: '050', VA: '220', WA: '980', WV: '247', WI: '530', WY: '820',
};
const STATE_NAMES: Record<string, string> = {
  alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA', colorado: 'CO', connecticut: 'CT', delaware: 'DE', 'district of columbia': 'DC', florida: 'FL', georgia: 'GA', hawaii: 'HI', idaho: 'ID', illinois: 'IL', indiana: 'IN', iowa: 'IA', kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME', maryland: 'MD', massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS', missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', ohio: 'OH', oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA', 'puerto rico': 'PR', 'rhode island': 'RI', 'south carolina': 'SC', 'south dakota': 'SD', tennessee: 'TN', texas: 'TX', utah: 'UT', vermont: 'VT', virginia: 'VA', washington: 'WA', 'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY',
};
const NAMES_LONGEST_FIRST = Object.keys(STATE_NAMES).sort((a, b) => b.length - a.length);

/** The ZIP a place names ("01610", "Austin, TX 78701"), '' when none. */
export const zipOf = (place: string) => /\b(\d{5})(?:-\d{4})?\b/.exec(place)?.[1] ?? '';
/** The ZIP prefix a place points to (a ZIP, a state code or a state name), '' when it names no US place. */
export function zipPrefixOf(place: string) {
  const zip = zipOf(place);
  if (zip) return zip.slice(0, 3);
  const code = /(?:^|[\s,])([A-Za-z]{2})\s*$/.exec(place.trim());
  if (code && STATE_ZIP[code[1].toUpperCase()]) return STATE_ZIP[code[1].toUpperCase()];
  const words = place.toLowerCase();
  // "West Virginia" before "Virginia".
  const name = NAMES_LONGEST_FIRST.find((n) => new RegExp(`\\b${n}\\b`).test(words));
  return name ? STATE_ZIP[STATE_NAMES[name]] : '';
}
/** Ground days to a place: [fewest, most] (no place: every zone's). */
export function groundDays(place: string): [number, number] {
  const p = zipPrefixOf(place);
  const z = p ? ZONES.find(([a, b]) => p >= a && p <= b) : undefined;
  return z ? [z[2], z[2]] : [ZONES[0][2], ZONES[ZONES.length - 1][2]];
}

/** A lead time in business days ("5–7 days", "3–4 weeks", "2 weeks"); null when it can't be read. */
export function leadDays(lead: string): [number, number] | null {
  const m = /(\d+)\s*(?:[–—-]|to)?\s*(\d+)?\s*(?:business\s+)?(day|wk|week)/i.exec(lead ?? '');
  if (!m) return null;
  const k = /^w/i.test(m[3]) ? 5 : 1;
  const lo = Number(m[1]) * k;
  const hi = Number(m[2] ?? m[1]) * k;
  return lo > 0 && hi >= lo ? [lo, hi] : null;
}

/** A free proof before anything decorated is made: a day to send it, a day to approve it. */
const PROOF_DAYS = 2;
/** In-stock basics ship from the nearest of several warehouses: ground never takes longer than this. */
const WAREHOUSE_CAP = 3;
/** Ground takes a day longer Nov 20 – Dec 24. */
const peakAdd = (d: Date) => {
  const md = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return md >= '11-20' && md <= '12-24' ? 1 : 0;
};

/** `measure`: made to measure's collection window, business days people have to measure before the proof (none: 0). */
type Routed = Pick<WsItem, 'lead' | 'stock' | 'src' | 'back' | 'deco'> & { measure?: number };
/** The dates for one order of it: proof (none for an undecorated item), production, shipping and arrival, each [earliest, latest]. */
export type DeliveryPlan = { start: Date; /** Made to measure: the day measurements are in. */ measured: Date | null; proofBy: Date | null; make: [Date, Date]; ships: [Date, Date]; arrives: [Date, Date]; ground: [number, number] };

export function planOf(item: Routed, place: string, now = new Date()): DeliveryPlan | null {
  const lead = leadDays(item.lead);
  if (!lead) return null;
  let start = startDay(now);
  // Back-ordered: nothing moves before it's back.
  if (item.back && /^\d{4}-\d{2}-\d{2}$/.test(item.back)) {
    const back = onOrAfter(fromIso(item.back));
    if (back > start) start = back;
  }
  // Made to measure: everyone's measurements first (the design's dlPlan 'meas' leg), then the proof.
  const measured = item.measure ? addBusinessDays(start, item.measure) : null;
  if (measured) start = measured;
  const proofBy = item.deco.length ? addBusinessDays(start, PROOF_DAYS) : null;
  const from = proofBy ?? start;
  let ground = groundDays(place);
  if (item.stock === 'in' && item.src !== 'direct') ground = [Math.min(ground[0], WAREHOUSE_CAP), Math.min(ground[1], WAREHOUSE_CAP)];
  const ships: [Date, Date] = [addBusinessDays(from, lead[0]), addBusinessDays(from, lead[1])];
  return {
    start,
    measured,
    proofBy,
    make: [addBusinessDays(from, 1), ships[1]],
    ships,
    arrives: [addBusinessDays(ships[0], ground[0] + peakAdd(ships[0])), addBusinessDays(ships[1], ground[1] + peakAdd(ships[1]))],
    ground,
  };
}

const calendarDays = (a: Date, b: Date) => Math.round((day(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - day(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 864e5);
export const businessBetween = (a: Date, b: Date) => {
  let n = 0;
  for (let d = day(a.getFullYear(), a.getMonth(), a.getDate()); d < b; d = addBusinessDays(d, 1)) if (addBusinessDays(d, 1) <= b) n++;
  return n;
};

/** "about 5–7 days" / "about 2–4 weeks" from today; '' when it's confirmed on the quote. */
export function aboutWords(p: DeliveryPlan | null, now = new Date()) {
  if (!p) return '';
  const lo = Math.max(1, calendarDays(now, p.arrives[0]));
  const hi = Math.max(lo, calendarDays(now, p.arrives[1]));
  if (hi <= 12) return lo === hi ? `about ${lo} ${lo === 1 ? 'day' : 'days'}` : `about ${lo}–${hi} days`;
  const wlo = Math.max(1, Math.floor(lo / 7));
  return `about ${wlo}–${Math.max(wlo + 1, Math.ceil(hi / 7))} weeks`;
}
/** The card's line: "Arrives in about 2–4 weeks", or "Date confirmed on quote". */
export const arrivalLine = (item: Routed, place: string, now = new Date()) => {
  const w = aboutWords(planOf(item, place, now), now);
  return w ? `Arrives in ${w}` : 'Date confirmed on quote';
};

/** The plan against an in-hands date (YYYY-MM-DD): no date yet, in time (business days to spare), tight, or late (calendar days). */
export type Verdict = { k: 'nodate' } | { k: 'ok'; spare: number } | { k: 'tight' } | { k: 'late'; by: number };
export function verdictOf(p: DeliveryPlan, inHands: string): Verdict {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(inHands)) return { k: 'nodate' };
  const want = fromIso(inHands);
  const latest = p.arrives[1];
  if (latest > want) return { k: 'late', by: calendarDays(want, latest) };
  const spare = businessBetween(latest, want);
  return spare <= 1 && p.proofBy ? { k: 'tight' } : { k: 'ok', spare };
}

export const longDay = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export const shortDay = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const weekdayOf = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short' });
