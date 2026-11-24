import { money, type WsItem } from '@/content/wholesale';
import w from './wholesale.module.css';

/** Why a signed-in partner pays less than the list price (nothing when they don't). */
export default function PartnerPriceNote({ item }: { item: WsItem }) {
  if (!item.why || !item.listPrice) return null;
  return (
    <span className={w.partnerPrice}>
      <strong>Your price</strong> {`${item.why.name} · ${item.why.applies}. `}
      List price from <s>{money(item.listPrice)}</s>
    </span>
  );
}
