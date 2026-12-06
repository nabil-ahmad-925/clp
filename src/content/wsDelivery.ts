/**
 * Delivery Dates from CLP's admin (Programs & pricing › Shipping & tax), as the catalog brings them once CLP has saved
 * them: the cut-off, CLP's holidays, transit days by ZIP, the holiday season and the rush rules, and each item's route
 * days (`WsItem.ship`). Without them the site keeps its starting rules (content/wsArrival.ts). Set once per catalog
 * read (content/wholesale.ts loadWholesale), before any item is shown, so readers just ask for it.
 */
export type WsDelivery = {
  /** Orders in by this hour (Eastern) on a business day start that day. */
  cut: number;
  /** CLP's holidays (YYYY-MM-DD). */
  hol: string[];
  /** ZIP prefix from, to, then business days by ground, 2-day air and overnight. */
  zones: [string, string, number, number, number][];
  /** Ground takes `add` more days from MM-DD to MM-DD (none: no holiday season). */
  peak: [string, string, number] | null;
  /**
   * By route: rush takes this % off production, never under `min` days, and adds a fee of this % of the order, at least
   * this many dollars. Routes without rush are left out.
   */
  rush: Record<string, [number, number, number?, number?]>;
};
/**
 * One item's days before it ships (business days): proof, the blanks' trip to the decorator (pre), production or
 * handling (make, fewest and most), air freight and hub handling (post), ground capped at 3 from the nearest warehouse
 * (cap), a day more for freight (ltl). none: nothing ships. unknown: CLP confirms the date on the quote.
 */
export type WsShip = { r: string; none?: true; unknown?: true; proof?: number; pre?: number; make?: [number, number]; post?: number; cap?: boolean; ltl?: number };
export type ShipBy = 'ground' | 'exp' | 'over';

let current: WsDelivery | null = null;
let holidays: Set<string> | null = null;

/** The catalog's Delivery Dates (none: CLP hasn't saved them). */
export function setDelivery(d: WsDelivery | null | undefined) {
  current = d && Array.isArray(d.zones) && d.zones.length ? d : null;
  holidays = current ? new Set(current.hol) : null;
}
export const deliveryNow = () => current;
/** CLP's holidays when it has set them (else null: the US federal ones). */
export const clpHolidays = () => holidays;

/** Business days by `by` to a ZIP prefix ('' : [fastest, slowest] of every zone), from the saved zones. */
export function zoneDays(d: WsDelivery, prefix: string, by: ShipBy): [number, number] {
  const col = by === 'over' ? 4 : by === 'exp' ? 3 : 2;
  const z = prefix ? (d.zones.find(([a, b]) => prefix >= a && prefix <= b) ?? d.zones[d.zones.length - 1]) : null;
  if (z) return [z[col], z[col]];
  const all = d.zones.map((x) => x[col]);
  return [Math.min(...all), Math.max(...all)];
}

/** What rush adds for these routes ("adds 15% of the order, at least $75"): one fee for all, else words without numbers; '' when free. */
export function rushFeeWords(d: WsDelivery, routes: string[]) {
  const fees = [...new Set(routes.map((r) => d.rush[r]).filter(Boolean).map(([, , pct = 0, fee = 0]) => `${pct}|${fee}`))].filter((f) => f !== '0|0');
  if (!fees.length) return '';
  if (fees.length > 1) return 'adds a rush fee';
  const [pct, fee] = fees[0].split('|').map(Number);
  if (pct && fee) return `adds ${pct}% of the order, at least $${fee}`;
  return pct ? `adds ${pct}% of the order` : `adds $${fee}`;
}

/** The days a rush takes off production on a route (none: no rush there). */
export function rushMake(d: WsDelivery, route: string, make: [number, number]): [number, number] {
  const r = d.rush[route];
  if (!r) return make;
  const cut = (n: number) => Math.max(r[1], Math.ceil(n * (1 - r[0] / 100)));
  return [cut(make[0]), cut(make[1])];
}
