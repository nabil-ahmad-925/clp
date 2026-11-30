'use client';

import type { WsItem } from '@/content/wholesale';
import { useAddStarters } from '../bag/useAddStarters';
import w from '../wholesale.module.css';

/**
 * A folder's Add All to Quote (the design's fvQuote): each item not in Quote requests yet joins it at its minimum,
 * then the drawer opens. When none could be added it says why.
 */
export default function FolderToQuote({ items, folder }: { items: WsItem[]; folder: string }) {
  const add = useAddStarters();
  return (
    <span className={w.favQuoteWrap}>
      <button type="button" className={w.favQuote} disabled={add.busy || !items.length} onClick={() => void add.all(items, folder)}>
        {add.busy ? 'Adding…' : 'Add All to Quote'}
      </button>
      {add.note && (
        <span className={w.favQuoteNote} role="status">
          {add.note}
        </span>
      )}
    </span>
  );
}
