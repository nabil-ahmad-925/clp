import { quoteWords, rateWords, shortDay } from '@/content/wsKinds';
import { money, type WsItem } from '@/content/wholesale';
import { hiddenPriceWords, priceHidden } from '@/content/wsItemFields';
import w from './wholesale.module.css';

/** An item's price on its card: from what, the price it's struck down from, or "Request a Quote" when it isn't shown. */
export function CardPrice({ item }: { item: WsItem }) {
  // For rent only: its rent, never a sale price.
  if (item.offer === 'rent' && item.rental) {
    return (
      <span className={w.price}>
        <strong>For Rent</strong>
        <span> · {rateWords(item.rental)}</span>
      </span>
    );
  }
  if (item.quote && priceHidden(item) && quoteWords(item.quote).price) {
    return (
      <span className={w.price}>
        <strong>{quoteWords(item.quote).price}</strong>
        <span> · Request a Quote</span>
      </span>
    );
  }
  if (priceHidden(item)) {
    const [head, sub] = hiddenPriceWords(item);
    return (
      <span className={w.price}>
        <strong>{head}</strong>
        <span> · {sub}</span>
      </span>
    );
  }
  const was = item.listPrice ?? item.compareAt;
  return (
    <span className={w.price}>
      <strong>From {money(item.price)}</strong>
      <span>/ea</span>
      {was ? <s className={w.listPrice}>{money(was)}</s> : null}
      {item.preorder ? <span> · Pre-Order, closes {shortDay(item.preorder.closes)}</span> : null}
    </span>
  );
}
