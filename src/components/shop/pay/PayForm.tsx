'use client';

import { useState } from 'react';
import type { BulkRequest, PayKind, PayMethod, PayMethods, RequestActionInput } from '@/content/bulk';
import { payChoicesOf } from '@/content/bulkStages';
import PayShipping from './PayShipping';
import { money } from './PaySummary';
import p from './pay.module.css';

const OPTION_WORDS: Record<PayKind, [string, string]> = {
  deposit: ['50% deposit', 'Starts production once your proof is approved. The rest is due before shipping.'],
  full: ['Pay in full', 'Nothing more to pay later.'],
  balance: ['Balance', 'What’s left. Your order ships once it’s confirmed.'],
  shipping: ['Shipping', 'The shipping you chose, at cost. Your order ships once it’s confirmed.'],
};
const METHODS: [PayMethod | 'card', string][] = [
  ['bank', 'Bank transfer'],
  ['zelle', 'Zelle'],
  ['check', 'Check'],
  ['card', 'Card'],
];

/** Before the API said which ways are on: bank transfer, Zelle and check (CLP confirms them), no card. */
const MANUAL_ONLY: PayMethods = { bank: true, zelle: true, check: true, card: false };

/**
 * How much (the deposit or all of it, later the balance, with or without their shipping) and how: only the ways CLP
 * offers now (clp-api shared/pay-methods.mjs). Bank transfer, Zelle or check: CLP's details and their reference, then
 * CLP confirms it. Card: Stripe's secure page, confirmed as soon as it goes through.
 */
export default function PayForm({ r, busy, error, onSend, onCard }: { r: BulkRequest; busy: boolean; error: string; onSend: (input: RequestActionInput) => void; onCard: (input: RequestActionInput) => void }) {
  // Shipping as its own line: each kind comes with and without the shipping, and they choose (one choice per kind here).
  const all = payChoicesOf(r);
  const opts = all.filter((o, i) => all.findIndex((x) => x.kind === o.kind) === i);
  const [kind, setKind] = useState<PayKind>(opts[0]!.kind);
  const [withShipping, setWithShipping] = useState(true);
  const on = r.payTo?.methods ?? MANUAL_ONLY;
  const methods = METHODS.filter(([id]) => on[id]);
  const [method, setMethod] = useState<PayMethod | 'card'>(methods[0]?.[0] ?? 'bank');
  const [reference, setReference] = useState('');
  const [sentOn, setSentOn] = useState('');
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);
  const to = r.payTo;
  // Each kind's amount as they'd pay it now: with the shipping while it's ticked (or only the shipping is left).
  const pickFor = (k: PayKind) => (withShipping ? all.find((o) => o.kind === k && o.shipping) : undefined) ?? all.find((o) => o.kind === k && !o.shipping) ?? all.find((o) => o.kind === k);
  const shipped = all.find((o) => o.kind === kind && o.shipping);
  const plain = all.find((o) => o.kind === kind && !o.shipping);
  // Only their shipping left, or the choice to add it to this payment.
  const chosen = pickFor(kind);
  const amount = chosen?.amount ?? 0;
  const missing = method === 'card' ? '' : !reference.trim() ? (method === 'check' ? 'Enter the check number.' : 'Enter the transfer or Zelle confirmation number.') : '';
  const send = () => (missing ? setTried(true) : method !== 'card' && onSend({ kind, method, reference: reference.trim(), sentOn, note: note.trim(), ...(chosen?.shipping ? { withShipping: true } : {}) }));
  const details = method === 'bank' ? to?.bank : method === 'zelle' ? to?.zelle : method === 'check' ? to?.checks : '';
  return (
    <section className={p.card} aria-label="Pay">
      <span className={p.kicker}>WHAT YOU PAY NOW</span>
      <div className={p.options} role="radiogroup" aria-label="What you pay now">
        {opts.map((o) => (
          <button key={o.kind} type="button" role="radio" aria-checked={kind === o.kind} className={p.option} onClick={() => setKind(o.kind)}>
            <b>
              {OPTION_WORDS[o.kind][0]} · {money(pickFor(o.kind)?.amount ?? o.amount)}
            </b>
            <span>{OPTION_WORDS[o.kind][1]}</span>
          </button>
        ))}
      </div>
      <PayShipping r={r} shipping={shipped && plain ? shipped.shipping! : 0} on={withShipping} onToggle={setWithShipping} />
      <span className={p.kicker}>HOW YOU PAY</span>
      <div className={p.tabs} role="tablist" aria-label="How you pay">
        {methods.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={method === id} className={p.tab} onClick={() => setMethod(id)}>
            {label}
          </button>
        ))}
      </div>
      {method === 'card' ? (
        <>
          <div className={p.details}>
            <span className={p.mut}>Pay {money(amount)} on Stripe’s secure page. We never see your card number.</span>
          </div>
          {error && (
            <span className={p.error} role="alert">
              {error}
            </span>
          )}
          <button type="button" className={p.pay} disabled={busy} onClick={() => onCard({ kind, ...(chosen?.shipping ? { withShipping: true } : {}) })}>
            {busy ? 'Opening…' : `Pay ${money(amount)} by Card`}
          </button>
          <span className={p.mut}>It’s confirmed as soon as it goes through, and the receipt comes from Stripe.</span>
        </>
      ) : (
        <>
          <div className={p.details}>
            <span className={p.mut}>Send {money(amount)} to {to?.payee || 'Compete Like Pros'}</span>
            <pre>{details || 'Our payment details aren’t posted here yet. Ask for them in Messages on your quote request and we reply there, usually within 1 business day.'}</pre>
            <span className={p.mut}>Put {r.ref} on the payment so we can match it.{to?.note ? ` ${to.note}` : ''}</span>
          </div>
          <div className={p.fields}>
            <label>
              {method === 'check' ? 'Check number' : 'Transfer or Zelle confirmation number'}
              <input value={reference} maxLength={120} aria-invalid={tried && Boolean(missing)} onChange={(e) => setReference(e.target.value)} />
            </label>
            <label>
              {method === 'check' ? 'Date mailed' : 'Date sent'} (optional)
              <input type="date" value={sentOn} onChange={(e) => setSentOn(e.target.value)} />
            </label>
          </div>
          <label className={p.full}>
            Note for our team (optional)
            <textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          {(tried && missing) || error ? (
            <span className={p.error} role="alert">
              {tried && missing ? missing : error}
            </span>
          ) : null}
          <button type="button" className={p.pay} disabled={busy} onClick={send}>
            {busy ? 'Sending…' : `I’ve Sent ${money(amount)}`}
          </button>
          <span className={p.mut}>We confirm it once it’s in our account, usually within 1 business day, and e-mail you a receipt.</span>
        </>
      )}
    </section>
  );
}
