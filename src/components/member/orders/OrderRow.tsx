import Link from 'next/link';
import type { MemberOrder } from '@/content/member';
import { StatusPill } from '../parts';
import p from '../page.module.css';

const itemText = (i: MemberOrder['items'][number]) => `${i.name}${i.option ? ` (${i.option})` : ''}${i.qty > 1 ? ` × ${i.qty}` : ''}`;
const money = (n: number) => (n > 0 ? `$${n.toFixed(2)}` : 'Free');

/** One order in Orders & Pre-Orders: its number, what's in it, who sold it, where it stands, and its page. */
export default function OrderRow({ order }: { order: MemberOrder }) {
  return (
    <tr>
      <td data-label="Order">
        <span>
          <span className={p.strong}>#{order.number}</span>
          <span className={p.muted}>
            {order.kind === 'preorder' ? 'Pre-order' : 'Store order'} · {money(order.total)}
          </span>
        </span>
      </td>
      <td data-label="Items">{order.items.map(itemText).join(', ')}</td>
      <td data-label="Sold By">
        <span>
          {order.soldBy}
          {order.madeBy && order.madeBy !== order.soldBy && <span className={p.muted}>Made by {order.madeBy}</span>}
        </span>
      </td>
      <td data-label="Status">
        <StatusPill {...order.status} />
      </td>
      <td data-label="">
        <Link href={order.link} className={p.pill}>
          Details
        </Link>
      </td>
    </tr>
  );
}
