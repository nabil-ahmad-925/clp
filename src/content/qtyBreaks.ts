/**
 * Wholesale quantity breaks: the minimum, then about 5× and 10× (48 and 144 for apparel-size minimums), 8% and 15% off.
 * Pure. The site's product pages and studio, and the partner admin's Shop wholesale (it copies this file with
 * scripts/sync-widgets.mjs) price with it, so both show the same tiers.
 */
type Breakable = { min: number; breaks?: [number, number][] };

/**
 * The quantity discounts, ascending: CLP's own (Programs & pricing › Quantity breaks, the catalog item's `breaks`), else
 * list price, 8% off from the second break, 15% off from the third.
 */
const discounts = (i: Breakable): [number, number][] =>
  i.breaks
    ? [[0, 1], ...i.breaks]
    : [
        [0, 1],
        [i.min < 12 ? i.min * 5 : 48, 0.92],
        [i.min < 12 ? i.min * 10 : 144, 0.85],
      ];
/** The price factor at a quantity: the deepest discount it has reached. */
export const tierOf = (i: Breakable, total: number) => discounts(i).filter(([q]) => total >= q).at(-1)![1];
/**
 * The breaks a buyer sees, from the item's minimum (at the price that applies there) up: never a break below the
 * minimum, never the same quantity twice (a minimum of 48 starts at the 48-piece price).
 */
export const breaksOf = (i: Breakable): [number, number][] => [[i.min, tierOf(i, i.min)], ...discounts(i).filter(([q]) => q > i.min)];
