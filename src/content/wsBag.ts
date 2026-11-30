import type { BulkInput, BulkKind } from './bulk';
import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * Wholesale quote requests not sent yet (the design's "Quote requests" drawer): items added from the design studio's
 * Add to Order (and later product pages), sent together at checkout. Each line keeps the request its page would send
 * (`input`, pictures already uploaded) and what the drawer shows of it (`view`). A guest's stay in this browser; a
 * partner's are saved on the account (clp-api /my/wholesale-bag, shared/ws-bag.mjs) and follow them. Pure, but for
 * the account calls.
 */
export type BagView = { name: string; brand: string; color: string; colorName: string; total: number; sizes: string; art: string; estimate: number | null; mockup: string; lead: string; studio?: boolean };
export type BagLine = { key: string; itemId: string; kind: Extract<BulkKind, 'quote' | 'order'>; at: string; view: BagView; input: Omit<BulkInput, 'contact'> };
export type AccountBag = { lines: BagLine[]; version: number };

export const MAX_BAG = 30;
/** A guest's pictures are kept 30 days unless a request uses them: older lines are set up again. */
export const GUEST_DAYS = 28;

const random = (n: number, chars: string) => {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};
export const lineKey = () => `l-${random(12, 'abcdefghijklmnopqrstuvwxyz0123456789')}`;
/** One checkout's reference: each request's brief carries it, so CLP's desk sees them as one order. */
export const checkoutRef = () => `G-${random(8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789')}`;

/** What the lines add up to: pieces, the priced lines' subtotal, and how many are quoted. */
export function bagTotals(bag: BagLine[], guest: boolean) {
  const priced = guest ? [] : bag.filter((l) => l.kind === 'order' && l.view.estimate !== null);
  return { pieces: bag.reduce((n, l) => n + l.view.total, 0), sub: Math.round(priced.reduce((n, l) => n + (l.view.estimate ?? 0), 0) * 100) / 100, quoted: bag.length - priced.length };
}
/** Every line is quoted (a guest's always are): checkout is a quote request, no payment. */
export const allQuote = (bag: BagLine[], guest: boolean) => guest || bag.every((l) => l.kind !== 'order' || l.view.estimate === null);
/** A guest's lines whose pictures may be gone. */
export const tooOld = (l: BagLine, now = Date.now()) => now - Date.parse(l.at) > GUEST_DAYS * 86_400_000;
/** Both lists: the account's lines first, then the browser's it doesn't have, up to the most it holds. */
export const mergeBags = (account: BagLine[], guest: BagLine[]) => [...account, ...guest.filter((g) => !account.some((a) => a.key === g.key))].slice(0, MAX_BAG);

const PATH = '/my/wholesale-bag';
export const getMyBag = () => partnerCall<AccountBag>(mfg(PATH));
export const saveMyBag = (lines: BagLine[], version: number) => partnerCall<AccountBag>(mfg(PATH), { method: 'PUT', body: JSON.stringify({ lines, version }) });
