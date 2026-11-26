'use client';

import { useEffect, useState } from 'react';
import { onCartIdChange } from '@/content/cart';
import { loadOrders, ORDERS_PER_PAGE, type OrdersPage } from '@/content/wsOrdersApi';

/**
 * Their Orders, a page at a time from the API (newest first, 10 a page, with the total): the cursor of every page seen
 * so far, so Previous goes back without reading from the start. Read again when they come back to the tab (CLP moves
 * orders along meanwhile) and when a guest's browser cart changes (their requests are kept under it).
 */
export function useOrders(partner: boolean, ready: boolean) {
  const [cursors, setCursors] = useState<string[]>(['']);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<OrdersPage | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const cursor = cursors[page] ?? '';
  useEffect(() => {
    if (!ready) return;
    let live = true;
    loadOrders(partner, { cursor }).then(
      (d) => {
        if (!live) return;
        setData(d);
        setFailed(false);
        setCursors((list) => (d.nextCursor ? [...list.slice(0, page + 1), d.nextCursor] : list.slice(0, page + 1)));
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [partner, ready, cursor, page, attempt]);
  useEffect(() => {
    const again = () => document.visibilityState === 'visible' && setAttempt((n) => n + 1);
    document.addEventListener('visibilitychange', again);
    const stop = onCartIdChange(() => (setCursors(['']), setPage(0), setData(null), setAttempt((n) => n + 1)));
    return () => {
      document.removeEventListener('visibilitychange', again);
      stop();
    };
  }, []);
  const go = (n: number) => {
    setData(null);
    setFailed(false);
    setPage(n);
    window.scrollTo({ top: 0 });
  };
  return {
    data,
    failed,
    page,
    first: page * ORDERS_PER_PAGE + 1,
    hasPrev: page > 0,
    hasNext: Boolean(cursors[page + 1]),
    prev: () => go(page - 1),
    next: () => go(page + 1),
    retry: () => (setFailed(false), setAttempt((n) => n + 1)),
  };
}
