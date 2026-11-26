'use client';

import type { WsItem } from '@/content/wholesale';
import { extraWords, isOff, variantExtra } from '@/content/wsItemFields';
import { sizeNote } from '@/content/wsStock';
import w from './wholesale.module.css';

/** How many of each size in the picked color: what's left, what it costs more, and the ones not offered in it. */
export default function WsQuantities({ item, color, sizes, qty, onQty }: { item: WsItem; color: string; sizes: string[]; qty: Record<string, string>; onQty: (q: Record<string, string>) => void }) {
  return (
    // One row of every size (a phone: 5 to a row when there are more), or the one box at a fifth of the width.
    <div className={w.qtyGrid} data-many={sizes.length > 5} style={{ ['--n' as string]: sizes.length > 1 ? sizes.length : 5 }}>
      {sizes.map((z) => {
        const off = isOff(item, color, z === 'Qty' ? '' : z);
        const note = off ? 'Not offered' : [sizeNote(item, color, z), extraWords(variantExtra(item, color, z === 'Qty' ? '' : z))].filter(Boolean).join(' · ');
        return (
          <label key={z} className={w.qtyCell}>
            <span>
              {z}
              {note && <em className={w.sizeNote}> · {note}</em>}
            </span>
            <input type="text" inputMode="numeric" disabled={off} data-has={!off && Number(qty[z]) > 0} value={off ? '' : (qty[z] ?? '')} placeholder={off ? '–' : '0'} aria-label={`Quantity ${z}`} onChange={(e) => onQty({ ...qty, [z]: e.target.value.replace(/\D/g, '').slice(0, 5) })} />
          </label>
        );
      })}
    </div>
  );
}
