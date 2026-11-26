import { balanceDue } from './bulkStages';
import type { BulkRequest } from './bulk';
import type { WsItem } from './wholesale';
import { addBusinessDays, businessBetween, isoDay, leadDays, planOf, zipOf } from './wsArrival';

/**
 * Wholesale › Orders (the design's order history and order page): a request that became an order, followed through the
 * 7 steps the design shows, each with the date it was planned for, where it is now and whether it's behind. Pure.
 *
 * The plan is the item's lead time from the day the order was placed (its quote approved), CLP's quoted lead time when
 * it gave one, to the delivery address's ZIP (content/wsArrival.ts). Once it ships, CLP's arrival date replaces it.
 */
export const ORDER_STEPS = ['Proof sent', 'Approved', 'In production', 'QC', 'Shipped', 'Out for delivery', 'Delivered'] as const;

/** Where the order is overall: moving, paused by CLP, cancelled, or delivered (or closed after shipping). */
export type OrderState = 'open' | 'hold' | 'cancelled' | 'done';
export type OrderTrack = {
  /** The step it's at now (0–6): the design's "Now". */
  cur: number;
  state: OrderState;
  /** Each step's planned date (none: no lead time to plan from). */
  dates: (Date | null)[];
  /** When it should arrive (none: confirmed on the quote). */
  arrives: Date | null;
  /** Business days the step it's at is behind its plan (0: on plan). */
  late: number;
  /** Where it is, in words ("Proof sent · waiting for your approval"). */
  words: string;
};

/** It became an order: its quote approved, or a step that only comes after (as clp-api shared/order-pages.mjs). */
export const isOrder = (r: BulkRequest) => Boolean(r.approvedAt) || ['deposit', 'proof', 'in-production', 'shipped'].includes(r.status);

/** When it became an order (the quote approved), else when it was sent. */
export const placedOn = (r: BulkRequest) => new Date(r.approvedAt ?? r.createdAt);

const dayOf = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso));

/** The planned date of each step, from the lead time (CLP's quoted one first) and the ZIP. */
export function orderDates(r: BulkRequest, item: WsItem | undefined): (Date | null)[] {
  const quoted = r.quote?.lead && leadDays(r.quote.lead) ? r.quote.lead : '';
  const lead = quoted || item?.lead || '';
  const zip = r.contact?.address?.postalCode || zipOf(r.contact?.deliverTo ?? '');
  // Every order is proofed before it's made (production waits for the approved proof), so the plan always has one.
  const p = planOf({ lead, stock: item?.stock ?? 'mto', src: item?.src ?? 'direct', back: '', deco: ['proof'] }, zip, placedOn(r));
  const eta = r.shipping?.eta ? dayOf(r.shipping.eta) : null;
  if (!p) return [null, null, null, null, null, eta, eta];
  const arrives = eta ?? p.arrives[1];
  return [addBusinessDays(p.start, 1), p.proofBy, p.make[0], p.make[1], p.ships[1], arrives, arrives];
}

/** The step it's at (0–6), from what has happened (a later step means the earlier ones are done). */
export function stepOf(r: BulkRequest) {
  const sh = r.shipping;
  if (sh?.deliveredAt) return 6;
  if (sh?.boxes?.some((b) => b.status === 'out' || b.status === 'delivered')) return 5;
  if (sh?.shippedAt) return 4;
  if (r.producedAt) return 3;
  if (r.status === 'in-production' || r.proof?.state === 'approved') return 2;
  if (r.proof?.sentAt) return 1;
  return 0;
}

function stateOf(r: BulkRequest): OrderState {
  if (r.status === 'closed') return r.shipping ? 'done' : 'cancelled';
  if (r.hold) return 'hold';
  return r.shipping?.deliveredAt ? 'done' : 'open';
}

function wordsOf(r: BulkRequest, cur: number, state: OrderState) {
  if (state === 'cancelled') return 'Cancelled';
  if (state === 'hold') return 'On hold';
  if (cur === 2) return r.status === 'in-production' ? 'In production' : r.status === 'deposit' ? 'Proof approved · deposit due' : 'Proof approved · production starting';
  if (cur === 3) return balanceDue(r) && !r.po ? 'Made · pay the balance to ship' : 'Quality check';
  // They asked for a change to the proof: CLP is making the next one.
  if (cur === 1 && r.proof?.state === 'changes') return 'Updating your proof';
  return ['Preparing your proof', 'Proof sent · waiting for your approval', '', '', 'Shipped', 'Out for delivery', 'Delivered'][cur];
}

/**
 * How far behind the step it's at is: the next step's planned date has gone by (the design's rule). Never while it waits
 * on them (their proof approval, the deposit) or CLP paused it.
 */
function lateBy(r: BulkRequest, cur: number, state: OrderState, dates: (Date | null)[], now: Date) {
  const theirs = (cur === 1 && r.proof?.state !== 'changes') || (cur === 2 && r.status === 'deposit');
  if (state !== 'open' || theirs || cur >= 6) return 0;
  const due = dates[Math.min(cur + 1, 6)] ?? dates[cur];
  if (!due || isoDay(due) >= isoDay(now)) return 0;
  return businessBetween(due, now);
}

export function orderTrack(r: BulkRequest, item: WsItem | undefined, now = new Date()): OrderTrack {
  const dates = orderDates(r, item);
  const state = stateOf(r);
  const cur = stepOf(r);
  return { cur, state, dates, arrives: dates[6], late: lateBy(r, cur, state, dates, now), words: wordsOf(r, cur, state) };
}

/** What's taking longer, for the heads-up ("production is taking a little longer than planned"). */
export const lateSubject = (cur: number) => ['your proof', 'your proof', 'production', 'the quality check', 'shipping', 'delivery', 'delivery'][cur] ?? 'your order';

/** The order's sizes in words ("M 12 · L 12"), or none for an item without sizes. */
export const sizesLine = (r: BulkRequest) =>
  r.styles
    .filter((s) => s.qty > 0)
    .map((s) => `${s.name} ${s.qty}`)
    .join(' · ');
