import { addBusinessDays, peakAdd, startFor } from './wsDays';
import { rushMake, zoneDays, type ShipBy, type WsDelivery, type WsShip } from './wsDelivery';

/** The dates for one order of it: proof (none for an undecorated item), production, shipping and arrival, each [earliest, latest]. */
export type DeliveryPlan = { start: Date; /** Made to measure: the day measurements are in. */ measured: Date | null; proofBy: Date | null; make: [Date, Date]; ships: [Date, Date]; arrives: [Date, Date]; ground: [number, number] };

/** In-stock basics ship from the nearest of several warehouses: ground never takes longer than this. */
export const WAREHOUSE_CAP = 3;

/**
 * An item's plan from CLP's saved Delivery Dates (the admin's Check a Date, shared/ship-public.mjs on the API): its
 * route's proof, the blanks' trip, production (its maker's time standard, its lead time or the route's default),
 * freight, then the transit to `prefix` (a ZIP's first three digits, '' when no place yet). `by`: how it ships after
 * production; `rush`: the route's rush cut. null: nothing ships, or CLP confirms the date on the quote. Pure.
 */
export function planBySettings(
  item: { deco: string[]; back?: string; measure?: number },
  s: WsShip,
  d: WsDelivery,
  prefix: string,
  now: Date,
  { by = 'ground', rush = false }: { by?: ShipBy; rush?: boolean } = {},
): DeliveryPlan | null {
  if (s.none || s.unknown || !s.make) return null;
  const { start, measured } = startFor(item, now);
  const proofBy = s.proof ? addBusinessDays(start, s.proof) : null;
  const from = addBusinessDays(proofBy ?? start, s.pre ?? 0);
  const make = rush ? rushMake(d, s.r, s.make) : s.make;
  const post = s.post ?? 0;
  const ships: [Date, Date] = [addBusinessDays(from, make[0] + post), addBusinessDays(from, make[1] + post)];
  let ground = zoneDays(d, prefix, by);
  if (by === 'ground' && s.cap) ground = [Math.min(ground[0], WAREHOUSE_CAP), Math.min(ground[1], WAREHOUSE_CAP)];
  if (by === 'ground' && s.ltl) ground = [ground[0] + s.ltl, ground[1] + s.ltl];
  const season = (at: Date) => (by === 'ground' ? peakAdd(at) : 0);
  return {
    start,
    measured,
    proofBy,
    make: [addBusinessDays(from, 1), addBusinessDays(from, make[1])],
    ships,
    arrives: [addBusinessDays(ships[0], ground[0] + season(ships[0])), addBusinessDays(ships[1], ground[1] + season(ships[1]))],
    ground,
  };
}
