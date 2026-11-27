import Link from 'next/link';
import type { BulkRequest } from '@/content/bulk';
import { sizesLine } from '@/content/wsOrders';
import { reorderHref } from './orders/links';
import o from './orders/orders.module.css';

/** A finished order: delivered, or closed after it shipped (never a cancelled or declined one). Pure. */
export const completed = (r: BulkRequest) => (r.status === 'shipped' && Boolean(r.shipping?.deliveredAt)) || (r.status === 'closed' && Boolean(r.shipping) && !r.cancelled && r.reply?.kind !== 'declined');

/**
 * Reorder on a finished order in Quote Requests (as on its order page): the item's page filled in from it, same art
 * and sizes (shop/item/useReorder.ts). A partner's, since the order is read back from their account; a made-from-scratch
 * request has no catalog item to fill in.
 */
export default function RequestReorder({ r, partner }: { r: BulkRequest; partner: boolean }) {
  if (!partner || r.itemId === 'custom' || !completed(r)) return null;
  const sizes = sizesLine(r);
  return (
    <div className={o.ro}>
      <Link href={reorderHref(r)} className={o.roBtn}>
        Reorder
      </Link>
      <span>
        Same art{sizes ? ' and sizes' : ''} as {r.ref}
      </span>
    </div>
  );
}
