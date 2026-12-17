'use client';

import { useSyncExternalStore } from 'react';
import { bookingMoney as dollars, discountHint, getsDiscount, priceShown, type BookingPricing } from '@/content/bookingPrice';
import { onPartnerSession, partnerSessionSnapshot, userFromSnapshot } from '@/content/partnerSession';
import styles from '../BookingModal.module.css';

type Props = { who: string; per: number | null; count: number; pricing: BookingPricing | null | undefined; /** What the price is made of (a party, its extra guests and add-ons), instead of who × per. */ lines?: { label: string; amount: number }[] };

/**
 * The booking pop-up's total: who × the price, then the host's partner discount (when the signed-in person gets it) and
 * CLP's booking fee (when the host passes it on), as the API will price the booking.
 */
export default function BookingTotal({ who, per, count, pricing, lines }: Props) {
  const user = userFromSnapshot(useSyncExternalStore(onPartnerSession, partnerSessionSnapshot, () => ''));
  const eligible = getsDiscount(pricing, user);
  const shown = per == null ? null : priceShown(per * count, pricing, eligible);
  const hint = !eligible && shown && shown.subtotal > 0 ? discountHint(pricing, dollars) : '';
  // The host's fee and discount are still coming: a placeholder, never a total that changes a moment later.
  const loading = pricing === undefined && shown != null && shown.subtotal > 0;
  return (
    <>
      {lines ? (
        lines.map((l) => (
          <span key={l.label} className={styles.totalLine}>
            {l.label}
            <span>{dollars(l.amount)}</span>
          </span>
        ))
      ) : (
        <span className={styles.totalLine}>
          {who}
          {per != null && <span>× {per === 0 ? 'Free' : dollars(per)}</span>}
        </span>
      )}
      {shown && shown.discount > 0 && (
        <span className={styles.totalLine}>
          Partner discount<span>−{dollars(shown.discount)}</span>
        </span>
      )}
      {shown && shown.fee > 0 && (
        <span className={styles.totalLine}>
          CLP booking fee<span>{dollars(shown.fee)}</span>
        </span>
      )}
      <span className={styles.totalMain}>
        Total
        {loading ? (
          <span className={styles.totalLoading} role="status" aria-label="Working out the total" />
        ) : (
          <span>{shown == null ? 'Set with the host' : shown.total === 0 ? 'Free' : dollars(shown.total)}</span>
        )}
      </span>
      {hint && <span className={styles.hint}>{hint}</span>}
    </>
  );
}
