'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { onPartnerSession, partnerSessionSnapshot, userFromSnapshot } from '@/content/partnerSession';
import type { WsCatalog } from '@/content/wholesale';
import { hasOwnPrices, loadMyPrices, pricedCatalog, type WsPrices } from '@/content/wsPrices';

/**
 * The catalog at the signed-in partner's prices. Null while theirs load on a first visit, so a list
 * price never flashes first. Prices that
 * can't be read: the list prices (the quote confirms them). Signing out shows the list prices again.
 */
export function usePartnerPricing(catalog: WsCatalog | null): WsCatalog | null {
  const raw = useSyncExternalStore(onPartnerSession, partnerSessionSnapshot, () => '');
  const user = useMemo(() => userFromSnapshot(raw), [raw]);
  const who = hasOwnPrices(user) ? user!.userId : '';
  const [mine, setMine] = useState<{ who: string; prices: WsPrices | null } | null>(null);
  // Seen at the list prices already (they signed in on this page): what they're doing stays up while theirs load.
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remembers what this page already showed
    if (catalog && !who) setSeen(true);
  }, [catalog, who]);
  useEffect(() => {
    if (!who || !catalog) return;
    let live = true;
    loadMyPrices(catalog.items.map((i) => i.id)).then(
      (prices) => live && setMine({ who, prices }),
      () => live && setMine({ who, prices: null }),
    );
    return () => {
      live = false;
    };
  }, [who, catalog]);
  return useMemo(() => {
    if (!catalog || !who) return catalog;
    if (mine?.who === who) return pricedCatalog(catalog, mine.prices);
    return seen ? catalog : null;
  }, [catalog, who, mine, seen]);
}
