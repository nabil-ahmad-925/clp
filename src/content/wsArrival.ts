import type { WsItem } from './wholesale';
import { addBusinessDays, businessBetween, calendarDays, fromIso, peakAdd, startFor } from './wsDays';
import { deliveryNow, zoneDays, type ShipBy, type WsShip } from './wsDelivery';
import { WAREHOUSE_CAP, planBySettings, type DeliveryPlan } from './wsPlanSet';

/**
 * When a Wholesale item would arrive: the cards' "Arrives in about 2–4 weeks" and the product page's Delivery dates
 * (proof, production, ships, arrives). Until CLP's delivery dates (each item's route, maker time standards, ship-from
 * places) come with the catalog, it's read from what the catalog has: the item's lead time, a free proof for anything
 * decorated, business days (no weekends or US federal holidays; orders after 2 pm ET start the next business day) and
 * ground transit from Massachusetts by ZIP or state. No lead time to read: the date is confirmed on the quote. Once CLP
 * has saved Delivery Dates the catalog brings them, and each item's route days (content/wsPlanSet.ts) are used instead.
 * Pure, but for the catalog's Delivery Dates (content/wsDelivery.ts).
 */

export { addBusinessDays, businessBetween, cutoffHour, cutoffToday, cutoffWords, holidaysOf, isBusinessDay, isoDay, startDay } from './wsDays';
export type { DeliveryPlan } from './wsPlanSet';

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
/** Ground days to a place: [fewest, most] (no place: every zone's). CLP's saved transit days when it has them. */
export function groundDays(place: string, by: ShipBy = 'ground'): [number, number] {
  const p = zipPrefixOf(place);
  const saved = deliveryNow();
  if (saved) return zoneDays(saved, p, by);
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

/** `measure`: made to measure's collection window, business days people have to measure before the proof (none: 0). */
type Routed = Pick<WsItem, 'lead' | 'stock' | 'src' | 'back' | 'deco'> & { measure?: number; ship?: WsShip };

/**
 * The item's dates to a place. CLP's saved Delivery Dates when the catalog has them (by: how it ships after
 * production, rush: the route's rush), else the starting rules from its lead time. null: confirmed on the quote.
 */
export function planOf(item: Routed, place: string, now = new Date(), how: { by?: ShipBy; rush?: boolean } = {}): DeliveryPlan | null {
  const saved = deliveryNow();
  if (saved && item.ship) return planBySettings(item, item.ship, saved, zipPrefixOf(place), now, how);
  const lead = leadDays(item.lead);
  if (!lead) return null;
  const { start, measured } = startFor(item, now);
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
