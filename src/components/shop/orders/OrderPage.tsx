'use client';

import Link from 'next/link';
import type { BulkRequest } from '@/content/bulk';
import type { WsItem } from '@/content/wholesale';
import { addBusinessDays, longDay } from '@/content/wsArrival';
import { isOrder, lateSubject, orderTrack, placedOn, sizesLine } from '@/content/wsOrders';
import { needsYou, statusOf } from '@/content/requestStatus';
import { shopHref } from '@/content/storefront';
import OrderSteps from './OrderSteps';
import OrdersLoading from './OrdersLoading';
import { ordersHref, placedDay, reorderHref, requestsHref } from './links';
import { useOrder } from './useOrder';
import o from './orders.module.css';

const MODES: Record<string, string> = { ground: 'Ground', air: 'Air', sea: 'Sea', express: 'Express' };

/** Placed when, how it ships and where to ("Placed Nov 3, 2026 · Ground shipping to Worcester, MA"). */
function placedLine(r: BulkRequest) {
  const a = r.contact?.address;
  const to = a?.city ? `${a.city}${a.state ? `, ${a.state}` : ''}` : '';
  const mode = MODES[r.shipment?.mode ?? ''] ?? '';
  const ship = mode || to ? ` · ${mode ? `${mode} shipping` : 'Shipping'}${to ? ` to ${to}` : ''}` : '';
  return `Placed ${placedDay(placedOn(r))}${ship}.`;
}

/** The order's item: its steps, when it arrives, a heads-up when it's behind, and Reorder. */
function OrderItem({ r, item, partner }: { r: BulkRequest; item: WsItem | undefined; partner: boolean }) {
  const t = orderTrack(r, item);
  const sizes = sizesLine(r);
  const arrival = r.shipping?.deliveredAt ? `Delivered ${longDay(new Date(r.shipping.deliveredAt))}` : t.state === 'cancelled' ? 'Cancelled' : t.arrives ? `Planned arrival ${longDay(t.arrives)}` : 'Date confirmed on quote';
  return (
    <div className={o.card}>
      <h2>{r.itemName}</h2>
      <div className={o.row}>
        <span>
          {r.qty} {r.qty === 1 ? 'piece' : 'pieces'} · {t.words}
        </span>
        <span>{arrival}</span>
      </div>
      {sizes && <div className={o.sizes}>{sizes}</div>}
      <OrderSteps t={t} />
      {t.late > 0 && (
        <div className={o.warnBox} role="status">
          <b>Heads up:</b> {lateSubject(t.cur)} is taking a little longer than planned. We’re on it and will confirm your date by {longDay(addBusinessDays(new Date(), 1))}.
        </div>
      )}
      {t.state === 'hold' && (
        <div className={o.warnBox} role="status">
          <b>On hold:</b> {r.hold?.note || 'We’ve paused your order for now. We’ll be in touch about what’s next.'}
        </div>
      )}
      {t.state === 'cancelled' && r.cancelled && (
        <div className={o.note} role="status">
          <b>Cancelled:</b> {r.cancelled.reason}
        </div>
      )}
      {needsYou(r) && (
        <div className={o.needs}>
          <span>{statusOf(r)[0]}</span>
          <Link href={requestsHref()}>Open Quote Requests</Link>
        </div>
      )}
      {partner && r.itemId !== 'custom' && (
        <div className={o.ro}>
          <Link href={reorderHref(r)} className={o.roBtn}>
            Reorder
          </Link>
          <span>
            Same art{sizes ? ' and sizes' : ''} as {r.ref}
          </span>
        </div>
      )}
    </div>
  );
}

/** An order's page (the design's): placed when and where to, and its item's live timeline from proof to delivery. */
export default function OrderPage({ id, partner, ready, catalog }: { id: string; partner: boolean; ready: boolean; catalog: WsItem[] }) {
  const { r, failed, retry } = useOrder(partner, ready, id);
  const ref = r?.ref ?? '';
  return (
    <section className={o.page}>
      <nav className={o.crumbs} aria-label="Breadcrumb">
        <Link href={shopHref()}>Shop</Link> › <Link href={shopHref({ view: 'bulk' })}>Wholesale</Link> › <Link href={ordersHref()}>Orders</Link>
        {ref && <> › <span>{ref}</span></>}
      </nav>
      {failed && r === undefined ? (
        <div className={o.empty} role="alert">
          <strong>We couldn’t load this order</strong>
          <span>Check your connection and try again.</span>
          <button type="button" className={o.dark} onClick={retry}>
            Try Again
          </button>
        </div>
      ) : r === undefined ? (
        <OrdersLoading one />
      ) : !r || !isOrder(r) ? (
        <div className={o.empty}>
          <strong>{r ? 'This request isn’t an order yet' : 'Order not found'}</strong>
          <span>{r ? 'It becomes an order once you approve its quote. Follow it in Quote Requests until then.' : 'It may belong to another account, or the link is out of date.'}</span>
          <Link href={r ? requestsHref() : ordersHref()} className={o.dark}>
            {r ? 'Open Quote Requests' : 'Back to Orders'}
          </Link>
        </div>
      ) : (
        <>
          <h1>Order {ref}</h1>
          <p className={o.sub}>{placedLine(r)} Each item follows its own route, and we update this page as makers move it along.</p>
          <div className={o.list}>
            <OrderItem r={r} item={catalog.find((i) => i.id === r.itemId)} partner={partner} />
          </div>
        </>
      )}
    </section>
  );
}
