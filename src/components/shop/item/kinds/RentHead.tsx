import { rateWords } from '@/content/wsKinds';
import type { WsItem } from '@/content/wholesale';
import w from '../../wholesale.module.css';

/**
 * A rent-only item's line under its name: that it's for rent and its rates. It takes the place of the buy details
 * (stock, arrival, minimum, price tiers), which don't apply to something that is only rented.
 */
export default function RentHead({ item }: { item: WsItem }) {
  const r = item.rental;
  return (
    <>
      <span className={w.stock}>
        <span style={{ background: '#1E7A45' }} />
        {['For rent', r ? rateWords(r) : ''].filter(Boolean).join(' · ')}
      </span>
      <span className={w.itemDesc}>Pick your days below. CLP confirms them, and the deposit comes back at return less any damage or loss.</span>
    </>
  );
}
