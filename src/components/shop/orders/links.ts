import type { BulkRequest } from '@/content/bulk';
import { shopHref } from '@/content/storefront';

/** Wholesale › Orders, an order's page, and Reorder (its item's page filled in with that order: same art and sizes). */
export const ordersHref = () => shopHref({ view: 'bulk', orders: '1' });
export const orderHref = (r: Pick<BulkRequest, 'id'>) => shopHref({ view: 'bulk', order: r.id });
export const reorderHref = (r: Pick<BulkRequest, 'id' | 'itemId'>) => shopHref({ view: 'bulk', item: r.itemId, reorder: r.id });
export const requestsHref = () => shopHref({ view: 'bulk', reqs: '1' });

/** "Nov 3, 2026" */
export const placedDay = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
