'use client';

import { useEffect, useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import type { StudioDoc } from '@/content/wsStudio';
import { priceOf } from '../studio/engine/price';
import { rosterPieces } from '../studio/engine/roster';
import type { StudioData } from '../studio/engine/types';
import { studioData } from './studioPayload';

/**
 * The studio design's price for the page's quantity (the studio's own rule: extra spots, names & numbers, royalty,
 * setup and design help), once its data is in; null while it loads or when no studio design is in use.
 */
export function useStudioPrice(item: WsItem, doc: StudioDoc | null, qty: number, on: boolean) {
  const [data, setData] = useState<StudioData | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    studioData(item.id).then((d) => live && setData(d), () => {});
    return () => {
      live = false;
    };
  }, [item.id, on]);
  if (!on || !doc || !data || !qty) return null;
  return priceOf(item, data.library, data.areas.views, doc.doc.els, doc.look, qty, rosterPieces(doc.doc.roster) ? qty : 0, doc.help ?? null);
}
