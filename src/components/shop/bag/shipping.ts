import type { WsItem } from '@/content/wholesale';
import { addBusinessDays, businessBetween, planOf } from '@/content/wsArrival';

/**
 * Checkout's shipping choices (the design's Standard, Expedited, Rush), each with the day everything arrives: the
 * latest of the items' plans (their lead times, a free proof, the route to the ZIP). We have no shipping rates yet, so
 * none shows a price: the cost comes with the quote or proof. Rush asks for priority production, which CLP confirms.
 * Pure.
 */
export type ShipKey = 'std' | 'exp' | 'rush';
export type ShipOption = { k: ShipKey; name: string; what: string; at: Date | null };

const latest = (ds: Date[]) => (ds.length ? new Date(Math.max(...ds.map((d) => d.getTime()))) : null);

export function shipOptions(items: WsItem[], place: string, now = new Date()): ShipOption[] {
  const plans = items.map((i) => planOf(i, place, now));
  const known = plans.every(Boolean) && plans.length > 0;
  const P = plans.filter((p): p is NonNullable<typeof p> => Boolean(p));
  const std = known ? latest(P.map((p) => p.arrives[1])) : null;
  const shipsBy = known ? latest(P.map((p) => p.ships[1])) : null;
  // Never later than ground (a nearby address gets ground in 1 or 2 days anyway).
  const air = shipsBy ? addBusinessDays(shipsBy, 2) : null;
  const exp = air && std && std < air ? std : air;
  // Priority production: about 60% of the time from the proof to shipping, then overnight.
  const rush = known
    ? latest(
        P.map((p) => {
          const from = p.proofBy ?? p.start;
          return addBusinessDays(from, Math.max(3, Math.ceil(businessBetween(from, p.ships[1]) * 0.6)) + 1);
        }),
      )
    : null;
  return [
    { k: 'std', name: 'Standard', what: 'Ground · tracked', at: std },
    { k: 'exp', name: 'Expedited', what: '2-day air after production', at: exp },
    { k: 'rush', name: 'Rush', what: 'Priority production + overnight, confirmed with your quote', at: rush },
  ];
}

/** The chosen option is later than the in-hands date (YYYY-MM-DD). */
export const lateFor = (o: ShipOption | undefined, inHands: string) => Boolean(o?.at && /^\d{4}-\d{2}-\d{2}$/.test(inHands) && o.at > new Date(`${inHands}T23:59`));
export const dayWords = (d: Date | null) => (d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Date confirmed on your quote');
