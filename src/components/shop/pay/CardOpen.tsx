import type { Payment } from '@/content/bulk';
import { money } from './PaySummary';
import p from './pay.module.css';

/**
 * A card payment whose Stripe page is still open (clp-api shared/bulk-card.mjs): finish it there, or close it and pay
 * another way. Back from Stripe (?card=done) it says the payment is being confirmed: the page asks Stripe on each load.
 */
export default function CardOpen({ payment, back, busy, error, onCancel }: { payment: Payment; back: '' | 'done' | 'cancel'; busy: boolean; error: string; onCancel: () => void }) {
  return (
    <section className={p.card} aria-live="polite">
      <span className={p.kicker}>{back === 'done' ? 'CONFIRMING YOUR CARD PAYMENT' : 'CARD PAYMENT OPEN'}</span>
      <strong className={p.item}>{back === 'done' ? `Thank you. Stripe is confirming ${money(payment.amount)}.` : `Your card payment of ${money(payment.amount)} isn’t finished.`}</strong>
      <span className={p.mut}>{back === 'done' ? 'It usually takes a few seconds. Reload this page to see it received.' : 'Finish it on Stripe’s secure page, or close it and pay by bank transfer, Zelle or check instead. Nothing is charged until you finish.'}</span>
      {error && (
        <span className={p.error} role="alert">
          {error}
        </span>
      )}
      <span className={p.acts}>
        {payment.payUrl && back !== 'done' && (
          <a className={p.pay} href={payment.payUrl}>
            Finish Paying {money(payment.amount)}
          </a>
        )}
        <button type="button" className={p.light} disabled={busy} onClick={onCancel}>
          {busy ? 'Closing…' : 'Pay Another Way'}
        </button>
      </span>
    </section>
  );
}
