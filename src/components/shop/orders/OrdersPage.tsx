'use client';

import Link from 'next/link';
import type { BulkRequest } from '@/content/bulk';
import type { WsItem } from '@/content/wholesale';
import { longDay } from '@/content/wsArrival';
import { orderTrack, placedOn } from '@/content/wsOrders';
import { shopHref } from '@/content/storefront';
import { orderHref, placedDay, reorderHref } from './links';
import { useOrders } from './useOrders';
import OrdersLoading from './OrdersLoading';
import o from './orders.module.css';

/** The right of an order's row: running late, delivered, when it arrives, or its date still to come with the quote. */
function whenOf(r: BulkRequest, item: WsItem | undefined) {
  const t = orderTrack(r, item);
  if (t.state === 'cancelled') return <span>Cancelled</span>;
  if (t.state === 'hold') return <b className={o.warn}>On hold</b>;
  if (t.late) return <b className={o.late}>Running late</b>;
  if (r.shipping?.deliveredAt) return <span>Delivered {longDay(new Date(r.shipping.deliveredAt))}</span>;
  return <span>{t.arrives ? `Arrives by ${longDay(t.arrives)}` : 'Date on quote'}</span>;
}

/**
 * Wholesale › Orders (the design's order history): every order with where it stands and when it arrives, newest first,
 * 10 a page from the API. A partner reorders any of them with the same approved art (the design's Reorder).
 */
export default function OrdersPage({ partner, ready, catalog }: { partner: boolean; ready: boolean; catalog: WsItem[] }) {
  const list = useOrders(partner, ready);
  const items = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  const itemOf = (r: BulkRequest) => catalog.find((i) => i.id === r.itemId);
  return (
    <section className={o.page}>
      <nav className={o.crumbs} aria-label="Breadcrumb">
        <Link href={shopHref()}>Shop</Link> › <Link href={shopHref({ view: 'bulk' })}>Wholesale</Link> › <span>Orders</span>
      </nav>
      <h1>Orders</h1>
      <p className={o.sub}>Every order with a live timeline from proof to delivery.{partner ? ' Reorder anything with the same approved art.' : ''}</p>
      {list.failed && !list.data ? (
        <div className={o.empty} role="alert">
          <strong>We couldn’t load your orders</strong>
          <span>Check your connection and try again. Your orders are safe.</span>
          <button type="button" className={o.dark} onClick={list.retry}>
            Try Again
          </button>
        </div>
      ) : !list.data ? (
        <OrdersLoading />
      ) : !items.length ? (
        <div className={o.empty}>
          <strong>No orders yet</strong>
          <span>Once you approve a quote it becomes an order, and it shows here with its timeline from proof to delivery.</span>
          <Link href={shopHref({ view: 'bulk' })} className={o.dark}>
            Shop Wholesale
          </Link>
        </div>
      ) : (
        <div className={o.list}>
          {items.map((r) => (
            <div key={r.id} className={`${o.card} ${o.li}`}>
              <Link href={orderHref(r)} className={o.open}>
                <h2>{r.ref ?? 'Order'}</h2>
                <span className={o.row}>
                  <span>
                    {r.qty} × {r.itemName}
                  </span>
                  {whenOf(r, itemOf(r))}
                </span>
              </Link>
              {partner && r.itemId !== 'custom' && (
                <div className={o.ro}>
                  <Link href={reorderHref(r)} className={o.roBtn}>
                    Reorder
                  </Link>
                  <span>Placed {placedDay(placedOn(r))} · same art</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {list.data && total > 0 && (
        <div className={o.pager}>
          <span>
            {list.first}–{list.first + items.length - 1} of {total}
          </span>
          <span className={o.pagerBtns}>
            <button type="button" onClick={list.prev} disabled={!list.hasPrev}>
              ← Previous
            </button>
            <button type="button" onClick={list.next} disabled={!list.hasNext}>
              Next →
            </button>
          </span>
        </div>
      )}
    </section>
  );
}
