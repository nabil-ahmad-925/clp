import type { BulkRequest } from '@/content/bulk';
import { money } from './PaySummary';
import p from './pay.module.css';

/**
 * Their shipping on the payment page (clp-api shared/pay-split.mjs): pay it with this payment (all of it, at cost) or
 * later on its own, before the order ships. Not chosen yet: where to choose it. Nothing when shipping isn't its own line.
 */
export default function PayShipping({ r, shipping, on, onToggle }: { r: BulkRequest; shipping: number; on: boolean; onToggle: (on: boolean) => void }) {
  const ship = r.shipOptions;
  if (!ship?.options.length) return null;
  if (!ship.chosen) return <p className={p.note}>Choose how it ships on your request to add the shipping to a payment. You can pay the items now and the shipping later.</p>;
  if (!shipping) return null;
  return (
    <label className={p.shipTick}>
      <input type="checkbox" checked={on} onChange={(e) => onToggle(e.target.checked)} />
      <span>
        <b>Include my shipping · {money(shipping)}</b>
        <span className={p.mut}>At cost, with nothing added. Leave it off to pay the items only now and the shipping before it ships.</span>
      </span>
    </label>
  );
}
