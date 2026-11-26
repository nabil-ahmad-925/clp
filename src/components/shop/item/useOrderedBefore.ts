'use client';

import { useEffect, useState } from 'react';
import type { BulkRequest } from '@/content/bulk';
import { isOrder } from '@/content/wsOrders';
import { loadOrders, loadRequest } from '@/content/wsOrdersApi';

/**
 * A partner's earlier order of this item (the design's "You ordered this before"): the one they chose to reorder (from
 * Orders), else their latest order of it. `onReorder` runs once when the chosen one arrives, to fill the page with it.
 */
export function useOrderedBefore(partner: boolean, itemId: string, reorderId: string, onReorder: (r: BulkRequest) => void) {
  const [past, setPast] = useState<BulkRequest | null>(null);
  useEffect(() => {
    if (!partner) return;
    let live = true;
    const latest = () => loadOrders(true, { itemId, limit: 1 }).then((p) => p.items[0] ?? null);
    const chosen = reorderId ? loadRequest(true, reorderId).then((r) => (r && r.itemId === itemId && isOrder(r) ? r : null)) : Promise.resolve(null);
    chosen
      .then(async (r) => {
        if (!live) return;
        if (r) {
          setPast(r);
          onReorder(r);
          return;
        }
        const last = await latest();
        if (live) setPast(last);
      })
      // Without it the page works as before: no box.
      .catch(() => live && setPast(null));
    return () => {
      live = false;
    };
    // Once per item and reorder: the callback fills the page and must not run again on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner, itemId, reorderId]);
  return past;
}
