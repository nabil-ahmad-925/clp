'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import type { BulkRequest } from '@/content/bulk';
import { arrivalWords, orderAction, type OrderInfo } from '@/content/bulkOrder';
import { payHref } from '@/content/bulkStages';
import { money } from '@/content/wholesale';
import st from './requestStage.module.css';
import o from './orderCard.module.css';

const SHIP_WORDS = { together: 'Ships together', each: 'Each item ships when ready' } as const;
const PAY_WORDS = { deposit: 'Pay Deposit', full: 'Pay in Full', balance: 'Pay Balance', shipping: 'Pay Shipping' } as const;

/** Where the order stands, for its chip. */
function chipOf(info: OrderInfo) {
  if (info.priced < info.open) return `Pricing ${info.priced} of ${info.open}`;
  if (info.canApprove) return 'Quote Ready';
  if (info.money.pending > 0) return 'Payment Being Confirmed';
  if (info.payChoices.some((c) => c.kind === 'deposit')) return 'Deposit Due';
  if (info.payChoices.some((c) => c.kind === 'balance')) return 'Balance Due';
  return info.money.balance <= 0 && info.money.total > 0 ? 'Paid' : 'In Progress';
}

/**
 * Several items checked out together, as one order on Quote Requests: one quote to approve once every item is priced,
 * one deposit (and one balance when it ships together), then each item's own card as before (its files, proof, maker
 * and shipping). An item's changes or decline stay on its own card.
 */
export default function OrderCard({ info, lines, partner, onItems, children }: { info: OrderInfo; lines: BulkRequest[]; partner: boolean; onItems: (items: BulkRequest[]) => void; children: ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const open = lines.filter((r) => !info.items.find((x) => x.id === r.id)?.dropped);
  const approve = async () => {
    setBusy(true);
    setError('');
    try {
      onItems(await orderAction(partner, open[0]!.id, 'approve-order'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t go through. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  const due = info.payChoices.find((c) => !c.withShipping && c.kind !== 'full');
  return (
    <section className={o.order} aria-label={`Order ${info.ref}`}>
      <div className={o.head}>
        <span>
          <span className={o.kicker}>ORDER</span>
          <strong>{info.ref}</strong>
          <span className={o.meta}>{[`${info.open} ${info.open === 1 ? 'item' : 'items'}`, SHIP_WORDS[info.ship], info.priced === info.open && info.money.total > 0 ? money(info.money.total) : '', arrivalWords(info.arrives)].filter(Boolean).join(' · ')}</span>
        </span>
        <span className={o.chip}>{chipOf(info)}</span>
      </div>
      {info.priced < info.open && (
        <div className={st.box}>
          <strong>WE’RE PRICING YOUR ORDER</strong>
          <span>
            {info.priced} of {info.open} items are priced. You approve one quote for the whole order once every item is, and pay one deposit.
          </span>
        </div>
      )}
      {info.canApprove && (
        <div className={st.box} data-on="true">
          <strong>YOUR ORDER’S QUOTE</strong>
          <ul className={o.lines}>
            {open.map((r) => (
              <li key={r.id}>
                <span>
                  {r.itemName} · {r.qty} {r.qty === 1 ? 'piece' : 'pieces'}
                </span>
                <b>{r.money ? money(r.money.total) : ''}</b>
              </li>
            ))}
            <li className={o.total}>
              <span>Order total</span>
              <b>{money(info.money.total)}</b>
            </li>
          </ul>
          <span>Approving it approves every item. A 50% deposit ({money(info.money.deposit)}) starts production. To change or drop an item, use Ask for Changes or Decline on its card below.</span>
          <span className={st.acts}>
            <button type="button" className={o.dark} disabled={busy} onClick={() => void approve()}>
              {busy ? 'Approving…' : `Approve Order · ${money(info.money.total)}`}
            </button>
          </span>
        </div>
      )}
      {!info.canApprove && info.money.pending > 0 && (
        <div className={st.box}>
          <strong>PAYMENT BEING CONFIRMED</strong>
          <span>You told us you sent {money(info.money.pending)} for this order. We confirm it once it’s in our account, usually within 1 business day.</span>
        </div>
      )}
      {due && (
        <div className={st.box} data-on="true">
          <strong>{due.kind === 'balance' ? 'BALANCE DUE' : 'DEPOSIT DUE'}</strong>
          <span>
            {due.kind === 'balance'
              ? `${money(due.amount)} is left to pay for the whole order before it ships. You’ve paid ${money(info.money.paid)} of ${money(info.money.total)}.`
              : `One 50% deposit (${money(due.amount)}) for every item starts production once each proof is approved. Or pay all ${money(info.money.balance)} now.`}
          </span>
          <span className={st.acts}>
            <Link href={`${payHref(open[0]!.id)}&order=1`} className={o.dark}>
              {PAY_WORDS[due.kind]} · {money(due.amount)}
            </Link>
          </span>
        </div>
      )}
      {error && (
        <span className={o.error} role="alert">
          {error}
        </span>
      )}
      <div className={o.items}>{children}</div>
    </section>
  );
}
