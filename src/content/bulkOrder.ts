import { cartId } from './cart';
import { call } from './partnerPages';
import { partnerCall } from './partnerSession';
import type { BulkRequest, PayKind, PayMethod, PayOption } from './bulk';

/**
 * Several items checked out together: one order (clp-api shared/order-group.mjs). Each item stays its own request (its
 * files, proof, maker and shipping), and the order is what they share: one quote to approve once every item is priced,
 * one deposit, and the balance once for the order (ship together) or item by item (ship each when ready).
 */
export type ShipWay = 'together' | 'each';
/** What a checkout line sends with its request: which order, which of its items, how it ships. */
export type OrderLine = { ref: string; n: number; of: number; ship: ShipWay };
export type OrderItem = { id: string; n: number; itemName: string; status: BulkRequest['status']; dropped: boolean; priced: boolean };
export type OrderPayChoice = { kind: PayKind; amount: number; withShipping?: boolean; shipping?: number };
export type OrderInfo = {
  ref: string;
  of: number;
  ship: ShipWay;
  items: OrderItem[];
  /** Items still in it (not declined or cancelled), and how many of them are priced. */
  open: number;
  priced: number;
  canApprove: boolean;
  approveWhy: string;
  money: { total: number; deposit: number; paid: number; pending: number; balance: number };
  payChoices: OrderPayChoice[];
  /** When it all arrives: the latest item's date once each shipped, before that the slowest item's lead time. */
  arrives?: { by: string } | { lead: string } | null;
};
/** When the whole order arrives (clp-api shared/order-group.mjs arrivalOf): its latest item, in words. */
export function arrivalWords(a: OrderInfo['arrives']) {
  if (!a) return '';
  if ('by' in a) return `Arrives by ${new Date(`${a.by}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}`;
  return `Ready in ${a.lead} (its slowest item)`;
}

export type OrderPayInput = { kind: PayKind; amount: number; method: PayMethod; reference: string; sentOn?: string; note?: string };

/** The order's steps: approve its quote for every item, or pay its deposit or balance. Every changed item comes back. */
export function orderAction(partner: boolean, id: string, action: 'approve-order' | 'pay-order', input: Partial<OrderPayInput> = {}) {
  const body = JSON.stringify({ action, ...input });
  const sent = partner
    ? partnerCall<{ item: BulkRequest; items: BulkRequest[] }>(`/my/designs/${encodeURIComponent(id)}`, { method: 'PATCH', body })
    : call<{ item: BulkRequest; items: BulkRequest[] }>(`/cart/${cartId()}/bulk/${encodeURIComponent(id)}`, { method: 'PATCH', body });
  return sent.then((r) => r.items);
}

/** After an order step: the items that came back, and the order's other items (a declined one) with the order as it is now. Pure. */
export function withFreshOrder(all: BulkRequest[], changed: BulkRequest[]): BulkRequest[] {
  const info = changed.find((r) => r.orderInfo)?.orderInfo;
  if (!info) return changed;
  const others = all.filter((r) => r.orderInfo?.ref === info.ref && !changed.some((c) => c.id === r.id)).map((r) => ({ ...r, orderInfo: info }));
  return [...changed, ...others];
}

/** The order's ways to pay, for the payment form: the items' money (each item's shipping is paid on that item). */
export const orderPayOptions = (info: OrderInfo): PayOption[] => info.payChoices.filter((c) => !c.withShipping).map((c) => ({ kind: c.kind, amount: c.amount }));

/** The list, each order's items together where its first one is, the others as they were. Pure. */
export type RequestBlock = { kind: 'one'; r: BulkRequest } | { kind: 'order'; info: OrderInfo; lines: BulkRequest[] };
export function requestBlocks(list: BulkRequest[]): RequestBlock[] {
  const out: RequestBlock[] = [];
  const orders = new Map<string, Extract<RequestBlock, { kind: 'order' }>>();
  for (const r of list) {
    const info = r.orderInfo;
    if (!info) {
      out.push({ kind: 'one', r });
      continue;
    }
    const block = orders.get(info.ref);
    if (block) block.lines.push(r);
    else {
      const next = { kind: 'order' as const, info, lines: [r] };
      orders.set(info.ref, next);
      out.push(next);
    }
  }
  for (const b of orders.values()) b.lines.sort((a, c) => (a.order?.n ?? 0) - (c.order?.n ?? 0));
  return out;
}
