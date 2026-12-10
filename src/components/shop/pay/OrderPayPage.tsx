'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { BulkRequest, RequestActionInput } from '@/content/bulk';
import { orderAction, orderPayOptions, type OrderInfo } from '@/content/bulkOrder';
import { shopHref } from '@/content/storefront';
import PayForm from './PayForm';
import { money } from './PaySummary';
import p from './pay.module.css';

/**
 * The payment page for an order (?view=bulk&pay=<one of its items>&order=1): one deposit for every item, or one
 * balance when it ships together, by bank transfer, Zelle or check (CLP confirms it). Each item's shipping is paid on
 * that item. The pay form is the one item's (PayForm), given the order's amounts and reference.
 */
export default function OrderPayPage({ r, info, partner, onItems }: { r: BulkRequest; info: OrderInfo; partner: boolean; onItems: (items: BulkRequest[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const options = orderPayOptions(info);
  // The order as the form reads a request: its reference and amounts, the ways CLP takes (no card for an order yet).
  const asOne: BulkRequest = { ...r, ref: info.ref, payChoices: options, payOptions: options, shipOptions: undefined, ...(r.payTo ? { payTo: { ...r.payTo, methods: { bank: true, zelle: true, check: true, ...r.payTo.methods, card: false } } } : {}) };
  const send = async (input: RequestActionInput) => {
    const amount = options.find((o) => o.kind === input.kind)?.amount ?? 0;
    if (!input.kind || !input.method || !input.reference) return;
    setBusy(true);
    setError('');
    try {
      onItems(await orderAction(partner, r.id, 'pay-order', { kind: input.kind, amount, method: input.method, reference: input.reference, sentOn: input.sentOn, note: input.note }));
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t go through. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={p.page}>
      <Link href={shopHref({ view: 'bulk', reqs: '1' })} className={p.back}>
        ← Back to Quote Requests
      </Link>
      <h1 className={p.title}>Pay for order {info.ref}</h1>
      <div className={p.grid}>
        <div className={p.main}>
          {sent || (info.money.pending > 0 && !options.length) ? (
            <section className={p.card} aria-live="polite">
              <span className={p.kicker}>{sent ? 'PAYMENT SENT' : 'BEING CONFIRMED'}</span>
              <strong className={p.item}>Thank you. We’re confirming {money(info.money.pending)}.</strong>
              <span className={p.mut}>We check it’s in our account, usually within 1 business day. Nothing else to do now.</span>
            </section>
          ) : options.length ? (
            <PayForm r={asOne} busy={busy} error={error} onSend={(input) => void send(input)} onCard={() => undefined} />
          ) : (
            <section className={p.card}>
              <span className={p.kicker}>NOTHING TO PAY NOW</span>
              <strong className={p.item}>{info.money.balance <= 0 && info.money.total > 0 ? 'Your order is paid in full.' : 'Nothing is due on the order right now.'}</strong>
            </section>
          )}
        </div>
        <aside className={p.card} aria-label="Your order">
          <span className={p.kicker}>YOUR ORDER</span>
          {info.items.filter((x) => !x.dropped).map((x) => (
            <span key={x.id} className={p.mut}>
              {x.n}. {x.itemName}
            </span>
          ))}
          <strong className={p.item}>Total {money(info.money.total)}</strong>
          <span className={p.mut}>
            Paid {money(info.money.paid)} · Left {money(info.money.balance)}
          </span>
        </aside>
      </div>
    </div>
  );
}
