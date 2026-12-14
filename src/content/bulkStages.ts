import type { BulkRequest, Payment } from './bulk';

/**
 * A request between its approved quote and shipping (clp-api shared/bulk-stages.mjs, bulk-payments.mjs): the 50%
 * deposit (or a verified buyer's PO) and the proof to approve, side by side (production starts once both are done:
 * clp-api shared/production-gate.mjs), then the balance before it ships. Pure, for both request lists on the shop and
 * the payment page.
 */

/** A proof is waiting for them to approve it. */
export const proofWaiting = (r: BulkRequest) => (r.status === 'deposit' || r.status === 'proof') && r.proof?.state === 'sent';

/** A payment they sent that CLP is still confirming. */
export const paymentPending = (r: BulkRequest) => (r.money?.pending ?? 0) > 0;
/** Their last payment, when CLP couldn't confirm it (they can pay again). */
export const lastRejected = (r: BulkRequest): Payment | null => {
  const last = r.payments?.at(-1);
  return last?.status === 'rejected' ? last : null;
};
/** Every way to pay now: with the shipping when it's its own line (payChoices), else the older list. */
export const payChoicesOf = (r: BulkRequest) => r.payChoices ?? r.payOptions ?? [];
/** Something they can pay now (the deposit, all of it, the balance, or their shipping). */
export const canPay = (r: BulkRequest) => payChoicesOf(r).length > 0;
/** The balance is due (after the deposit, before shipping). */
export const balanceDue = (r: BulkRequest) => payChoicesOf(r).some((o) => o.kind === 'balance');
/** Only their shipping is left to pay (shipping as its own line). */
export const shippingDue = (r: BulkRequest) => payChoicesOf(r).some((o) => o.kind === 'shipping');

/** The chip for these steps (words, background, text color), or null for any other status. */
export function stageChip(r: BulkRequest): [string, string, string] | null {
  // Already being made (a balance or shipping payment): both, so it never reads as if it stopped.
  if (paymentPending(r)) return [r.status === 'in-production' ? 'Being made · payment being confirmed' : 'Payment being confirmed', '#F2F1ED', '#444444'];
  if (proofWaiting(r)) return ['Proof to approve', '#111111', '#FFFFFF'];
  // The proof approved with the deposit still due: production starts once it's in.
  if (r.status === 'deposit' && r.proof?.state === 'approved') return ['Proof approved · deposit due', '#FBF3E2', '#8A6F33'];
  if (r.status === 'deposit') return lastRejected(r) ? ['Payment not received', '#FBEAE8', '#B03A2E'] : ['Deposit due', '#FBF3E2', '#8A6F33'];
  // Approved: the maker is starting production (it moves to In production when they do).
  if (r.status === 'proof' && r.proof?.state === 'approved') return ['Proof approved', '#E7F3EC', '#1E7A45'];
  if (r.status === 'proof') return ['Preparing your proof', '#F2F1ED', '#444444'];
  if (r.status === 'in-production' && balanceDue(r)) return ['Balance due', '#FBF3E2', '#8A6F33'];
  if (r.status === 'in-production' && shippingDue(r)) return ['Shipping due', '#FBF3E2', '#8A6F33'];
  return null;
}

/** The page where they pay (the shop's Wholesale view). */
export const payHref = (id: string) => `/shop/?view=bulk&pay=${encodeURIComponent(id)}`;
