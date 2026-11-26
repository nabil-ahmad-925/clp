import { cartId } from './cart';
import { read, retryBusy } from './partnerPages';
import { partnerCall } from './partnerSession';
import type { BulkRequest } from './bulk';

/**
 * Wholesale › Orders from the API: the requests that became orders, a page at a time with the total (clp-api
 * shared/order-pages.mjs, on the routes that list their requests: a partner's GET /my/designs, a guest's GET
 * /cart/{cartId}/bulk), and one of their requests by id for an order's page.
 */
export type OrdersPage = { items: BulkRequest[]; nextCursor: string | null; total: number };
export const ORDERS_PER_PAGE = 10;

const base = (partner: boolean) => (partner ? '/my/designs' : `/cart/${cartId()}/bulk`);
const get = <T,>(partner: boolean, qs: URLSearchParams) => (partner ? retryBusy(() => partnerCall<T>(`${base(true)}?${qs}`)) : read<T>(`${base(false)}?${qs}`));

/** One page of their orders, newest first; `itemId` keeps one item's (the product page's "You ordered this before"). */
export function loadOrders(partner: boolean, { cursor = '', limit = ORDERS_PER_PAGE, itemId = '' } = {}): Promise<OrdersPage> {
  const qs = new URLSearchParams({ view: 'orders', limit: String(limit) });
  if (cursor) qs.set('cursor', cursor);
  if (itemId) qs.set('itemId', itemId);
  return get<OrdersPage>(partner, qs).then((r) => ({ items: r.items ?? [], nextCursor: r.nextCursor ?? null, total: r.total ?? r.items?.length ?? 0 }));
}

/** One of their requests (an order's page, a reorder), or null when it isn't theirs or is gone. */
export const loadRequest = (partner: boolean, id: string) => get<{ items: BulkRequest[] }>(partner, new URLSearchParams({ id })).then((r) => r.items?.[0] ?? null);
