import { breaksOf, money, tierOf, type WsItem } from '@/content/wholesale';
import { hiddenPriceWords, priceHidden } from '@/content/wsItemFields';
import PartnerPriceNote from './PartnerPriceNote';
import { quoteWords } from '@/content/wsKinds';
import w from './wholesale.module.css';

/** The item page's wholesale price: its breaks and what they include, or that it's quoted when the price isn't shown. */
export default function WsItemPrice({ item, total }: { item: WsItem; total: number }) {
  if (priceHidden(item)) {
    const [head] = hiddenPriceWords(item);
    return (
      <span className={w.priceNote}>
        <strong>{item.quote ? quoteWords(item.quote).price || head : head}</strong> Pricing for this item is quoted for your order. {item.priceShow === 'partners' ? 'Partners see it when they sign in.' : item.quote ? `Tell us how many, the date you need it, your logo and notes. ${quoteWords(item.quote).terms}.` : 'Tell us how many and we reply within 2 business days.'}
      </span>
    );
  }
  const tier = tierOf(item, total);
  return (
    <>
      <div className={w.breaks}>
        {breaksOf(item).map(([q, f]) => (
          <div key={q} data-on={tier === f && total > 0}>
            <span>{q}+ pcs</span>
            <strong>
              {money(item.price * f)}
              <span> /ea</span>
            </strong>
          </div>
        ))}
      </div>
      {item.compareAt ? (
        <span className={w.priceNote}>
          Brand’s retail price <s>{money(item.compareAt)}</s>
        </span>
      ) : null}
      <PartnerPriceNote item={item} />
      {item.team && <span className={w.priceNote}>Team discounts: the more pieces you order, the less each costs. Printed on demand, so no freight or duty.</span>}
      <span className={w.priceNote}>
        <span className={w.decoChip}>{item.deco[0]} included</span>
        {item.stock === 'in' ? 'Wholesale price per piece with one print spot. Each extra spot adds about 12%.' : 'Estimated wholesale price per piece. Your quote confirms it.'} Yours to use however you like: hand out, give away or resell.
      </span>
    </>
  );
}
