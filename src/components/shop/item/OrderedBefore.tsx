import type { BulkRequest } from '@/content/bulk';
import { placedOn, sizesLine } from '@/content/wsOrders';
import { placedDay } from '../orders/links';
import r from './orderedBefore.module.css';

/**
 * "You ordered this before" (the design's, on the product page for a partner): that order, Reorder (its art, sizes,
 * color and address filled in, then on to the request) and Same Art as Order (its art and sizes, pressed again to go
 * back to their own).
 */
export default function OrderedBefore({ past, on, art, onReorder, onToggle }: { past: BulkRequest; on: boolean; art: string; onReorder: () => void; onToggle: () => void }) {
  const ref = past.ref ?? '';
  const sizes = sizesLine(past);
  const facts = [ref, placedDay(placedOn(past)), `${past.qty} ${past.qty === 1 ? 'piece' : 'pieces'}`, sizes, art].filter(Boolean).join(' · ');
  return (
    <div className={r.box} data-on={on}>
      <div>
        <b>You ordered this before</b>
        <span>{facts}</span>
      </div>
      <div className={r.actions}>
        <button type="button" className={r.dark} onClick={onReorder}>
          Reorder
        </button>
        <button type="button" aria-pressed={on} onClick={onToggle}>
          {on ? `Using Art From ${ref}` : `Same Art as Order ${ref}`}
        </button>
      </div>
      {on && <p>Same art{sizes ? ' and sizes' : ''} as {ref}. Pick your in-hands date and send it, and we’ll know it’s a reorder.</p>}
    </div>
  );
}
