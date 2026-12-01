'use client';

import Link from 'next/link';
import { fetchOrders } from '@/content/member';
import { shopHref } from '@/content/storefront';
import { LoadError, PageHead, ShowMore, SkeletonRows } from '../parts';
import p from '../page.module.css';
import { useMemberPages } from '../useMemberPages';
import OrderRow from './OrderRow';

/**
 * Orders & Pre-Orders (T309): every store order and pre-order made with the account's email, newest first, read page
 * by page from the API. Details opens the buyer's own page for it (status, tracking, changes).
 */
export default function OrdersPage() {
  const { items, next, more, loadingMore, moreError, error, retry } = useMemberPages(fetchOrders);
  return (
    <>
      <PageHead title="Orders & Pre-Orders" sub="Store orders ship to you. Pre-orders are handed out at the event." />
      {error && <LoadError message={error} onRetry={retry} />}
      {!error && (
        <div className={p.card}>
          {!items ? (
            <SkeletonRows rows={4} />
          ) : !items.length ? (
            <div className={p.empty}>
              <b>No orders yet</b>
              Orders you place with this account’s email show here.{' '}
              <Link href={shopHref()} className={p.strong}>
                Shop CLP
              </Link>
            </div>
          ) : (
            <>
              <table className={p.table}>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Items</th>
                    <th>Sold By</th>
                    <th>Status</th>
                    <th aria-label="Details" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((o) => (
                    <OrderRow key={`${o.kind}-${o.id}`} order={o} />
                  ))}
                </tbody>
              </table>
              {loadingMore && <SkeletonRows rows={2} />}
              <ShowMore next={next} loading={loadingMore} error={moreError} onMore={() => void more()} />
            </>
          )}
        </div>
      )}
    </>
  );
}
