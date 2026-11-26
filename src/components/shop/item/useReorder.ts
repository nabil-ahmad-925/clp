'use client';

import { useEffect, useRef, useState } from 'react';
import type { BulkRequest } from '@/content/bulk';
import type { WsItem } from '@/content/wholesale';
import type { DeliveryAddressState } from '../useDeliveryAddress';
import type { Wholesale } from '../wholesaleStore';
import type { WsDesign } from '../wsDesign';
import { designFromOrder } from './reorder';
import { useOrderedBefore } from './useOrderedBefore';

type Page = {
  item: WsItem;
  ws: Wholesale;
  design: WsDesign;
  typed: Record<string, string>;
  change: (patch: Partial<WsDesign>) => void;
  setQty: (q: Record<string, string>) => void;
  delivery: DeliveryAddressState;
};

/**
 * Reorder on a product page (the design's): a partner's earlier order of the item fills the page in (its art on each
 * spot, sizes and quantities; Reorder also its color and address), opened from Orders' Reorder (`reorderId`) or from
 * "You ordered this before". `ref` names the order it came from, for the request's brief; Same Art pressed again puts
 * back what they had.
 */
export function useReorder(partner: boolean, reorderId: string, page: Page) {
  const [ref, setRef] = useState('');
  const [was, setWas] = useState<{ design: WsDesign; typed: Record<string, string> } | null>(null);
  // The page as it is now, for a fill that runs when the order arrives (after the render that asked for it).
  const now = useRef(page);
  useEffect(() => {
    now.current = page;
  });
  const fill = (r: BulkRequest, all: boolean) => {
    const p = now.current;
    const x = designFromOrder(p.item, r, p.ws.assets);
    if (x.ups.length) p.ws.update((s) => ({ ups: [...s.ups.filter((u) => !x.ups.some((n) => n.id === u.id)), ...x.ups] }));
    setWas((w) => w ?? { design: p.design, typed: p.typed });
    if (x.spots) p.change(x.design);
    if (Object.keys(x.qty).length) p.setQty(x.qty);
    if (all && x.color) p.ws.update({ ic: x.color });
    if (all && r.contact?.address) p.delivery.use(r.contact.address);
    setRef(r.ref ?? '');
  };
  const past = useOrderedBefore(partner, page.item.id, reorderId, (r) => fill(r, true));
  const back = () => {
    if (was) {
      page.change(was.design);
      page.setQty(was.typed);
    }
    setWas(null);
    setRef('');
  };
  return {
    past,
    /** The order this page started from ('' when none). */
    ref,
    /** The earlier order's art names ("AFC crest, Wordmark"), for the box. */
    art: past ? designFromOrder(page.item, past, page.ws.assets).art.join(', ') : '',
    reorder: () => {
      if (!past) return;
      fill(past, true);
      document.getElementById('ws-quote')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    toggle: () => (ref ? back() : past && fill(past, false)),
  };
}
