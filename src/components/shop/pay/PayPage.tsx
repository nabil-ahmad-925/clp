'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { designAction, guestRequestAction, type BulkRequest, type RequestAction, type RequestActionInput } from '@/content/bulk';
import { canPay, paymentPending } from '@/content/bulkStages';
import { shopHref } from '@/content/storefront';
import CardOpen from './CardOpen';
import InvoiceCard from './InvoiceCard';
import OrderPayPage from './OrderPayPage';
import { withFreshOrder } from '@/content/bulkOrder';
import PayForm from './PayForm';
import { OrderSummary, PaymentHistory, money } from './PaySummary';
import p from './pay.module.css';

/** The card payment still open on Stripe, if any. */
const openCard = (r: BulkRequest) => (r.payments ?? []).find((x) => x.method === 'card' && x.status === 'submitted');

/**
 * The payment page for one Wholesale request (?view=bulk&pay=<id>): the order and its money, what to pay now and how,
 * and the payments so far. I've Sent tells CLP, who confirms it once it's in the account. By card it goes to Stripe's
 * page and back here (&card=done or &card=cancel); a card payment left open can be finished or closed.
 */
export default function PayPage({ id, items, partner, loaded, onChange }: { id: string; items: BulkRequest[]; partner: boolean; loaded: boolean; onChange: (r: BulkRequest) => void }) {
  const r = items.find((x) => x.id === id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const params = useSearchParams();
  const cardBack = params.get('card');
  const send = async (action: RequestAction, input: RequestActionInput) => {
    setBusy(true);
    setError('');
    try {
      const next = await (partner ? designAction : guestRequestAction)(id, action, input);
      // By card: on to Stripe's page.
      const url = action === 'pay-card' ? openCard(next)?.payUrl : '';
      if (url) return void window.location.assign(url);
      onChange(next);
      if (action === 'submit-payment') setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t go through. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  // An order's payment (several items checked out together): its own page.
  if (params.get('order') && r?.orderInfo) return <OrderPayPage r={r} info={r.orderInfo} partner={partner} onItems={(list) => withFreshOrder(items, list).forEach(onChange)} />;
  return (
    <div className={p.page}>
      <Link href={shopHref({ view: 'bulk', reqs: '1' })} className={p.back}>
        ← Back to Quote Requests
      </Link>
      <h1 className={p.title}>{r ? `Pay for ${r.ref}` : 'Payment'}</h1>
      {!r ? (
        <p className={p.mut}>{loaded ? 'We couldn’t find this request on this browser. Open it from Quote Requests, or from the link in our e-mail.' : 'Loading your request…'}</p>
      ) : !r.money ? (
        <p className={p.mut}>There’s no quote on this request yet, so there’s nothing to pay.</p>
      ) : (
        <div className={p.grid}>
          <div className={p.main}>
            {r && openCard(r) ? (
              <CardOpen payment={openCard(r)!} back={cardBack === 'done' ? 'done' : cardBack === 'cancel' ? 'cancel' : ''} busy={busy} error={error} onCancel={() => void send('cancel-card', {})} />
            ) : sent || paymentPending(r) ? (
              <section className={p.card} aria-live="polite">
                <span className={p.kicker}>{sent ? 'PAYMENT SENT' : 'BEING CONFIRMED'}</span>
                <strong className={p.item}>Thank you. We’re confirming {money(r.money.pending)}.</strong>
                <span className={p.mut}>We check it’s in our account, usually within 1 business day, and e-mail you a receipt. Nothing else to do now.</span>
              </section>
            ) : canPay(r) ? (
              <PayForm r={r} busy={busy} error={error} onSend={(input) => void send('submit-payment', input)} onCard={(input) => void send('pay-card', input)} />
            ) : (
              <section className={p.card}>
                <span className={p.kicker}>NOTHING TO PAY NOW</span>
                <strong className={p.item}>{r.money.balance <= 0 ? 'Your order is paid in full.' : r.po ? `Your purchase order ${r.po.number} covers it.` : 'Nothing is due right now.'}</strong>
              </section>
            )}
            {r.invoice && <InvoiceCard r={r} inv={r.invoice} />}
            <PaymentHistory list={r.payments ?? []} />
          </div>
          <OrderSummary r={r} />
        </div>
      )}
    </div>
  );
}
