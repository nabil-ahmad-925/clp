'use client';

import Link from 'next/link';
import { isoDay } from '@/content/wsArrival';
import DeliveryAddress from '../DeliveryAddress';
import { k } from './k';
import { dayWords } from './shipping';
import { PAY, type CheckoutState } from './useCheckout';

/** Checkout's step bodies and their done summaries (the design's coStepBody / coSummary). */
const TYPES = ['Youth club', 'School', 'Adult league', 'College', 'Event or company'];

function Field({ label, opt, error, children }: { label: string; opt?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <label className={k('fl', error && 'er')}>
      <span>
        {label}
        {opt && <small> optional</small>}
      </span>
      {children}
      {error && <span className={k('em')}>{error}</span>}
    </label>
  );
}

export function ContactBody({ c }: { c: CheckoutState }) {
  const set = (p: Partial<CheckoutState['who']>) => c.setWho({ ...c.who, ...p });
  return (
    <>
      <div className={k('co-f2')}>
        <Field label="Your name" error={c.err.name}>
          <input value={c.who.name} maxLength={120} autoComplete="name" placeholder="First and last name" onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Email" error={c.err.email}>
          <input type="email" value={c.who.email} maxLength={200} autoComplete="email" placeholder="you@example.com" onChange={(e) => set({ email: e.target.value })} />
        </Field>
      </div>
      <div className={k('co-f2')} style={{ marginTop: 16 }}>
        <Field label="Phone" opt>
          <input type="tel" value={c.who.phone} maxLength={30} autoComplete="tel" placeholder="(508) 555-0142" onChange={(e) => set({ phone: e.target.value })} />
        </Field>
        <Field label="Team, school or company" error={c.err.org}>
          <input value={c.who.organization} maxLength={120} autoComplete="organization" placeholder="e.g. Lowell Youth SC" onChange={(e) => set({ organization: e.target.value })} />
        </Field>
      </div>
      <div className={k('co-f2')} style={{ marginTop: 16 }}>
        <Field label="Team type" opt>
          <select value={c.who.type} onChange={(e) => set({ type: e.target.value })}>
            <option value="">Choose…</option>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <span />
      </div>
      <p className={k('co-note')}>
        Already a CLP partner? <Link href="/sign-in/?tab=partner">Sign in</Link> to use saved addresses and partner pricing.
      </p>
    </>
  );
}

export function DeliveryBody({ c }: { c: CheckoutState }) {
  return (
    <>
      <DeliveryAddress d={c.delivery} />
      {c.err.addr && <span className={k('em')}>{c.err.addr}</span>}
      <div className={k('co-f2')} style={{ marginTop: 20 }}>
        <Field label="In-hands date" error={c.err.date}>
          <input type="date" value={c.inHands} min={isoDay(new Date())} onChange={(e) => c.setInHands(e.target.value)} />
        </Field>
        <Field label="Delivery notes" opt>
          <input value={c.notes} maxLength={300} placeholder="Gate code, dock hours" onChange={(e) => c.setNotes(e.target.value)} />
        </Field>
      </div>
      <p className={k('co-note')}>The date your team needs everything in hand. We plan production around it.</p>
    </>
  );
}

function Radio({ on, pick, title, line, children }: { on: boolean; pick: () => void; title: string; line: string; children?: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={k('co-rad', on && 'on')} onClick={pick}>
      <span className={k('dot')} />
      <span className={k('tx')}>
        <b>{title}</b>
        <span>{line}</span>
      </span>
      {children}
    </button>
  );
}

export function ShippingBody({ c }: { c: CheckoutState }) {
  return (
    <>
      <div className={k('co-opt')} role="radiogroup" aria-label="Shipping method">
        {c.options.map((o) => (
          <Radio key={o.k} on={c.ship === o.k} pick={() => c.setShip(o.k)} title={o.name} line={`${o.at ? `Arrives by ${dayWords(o.at)}` : 'Date confirmed on your quote'} · ${o.what}`}>
            <span className={k('pr')}>In your quote</span>
          </Radio>
        ))}
      </div>
      {c.late && c.chosen && (
        <div className={k('co-warn')} role="status">
          <b>Heads up:</b> {c.chosen.name} arrives after your in-hands date ({dayWords(new Date(`${c.inHands}T12:00`))}). Pick a faster option, or tell us in the delivery notes and we’ll find a way.
        </div>
      )}
      <p className={k('co-note')}>Arrival dates include a free proof (1 business day) and production. Shipping cost comes with your {c.quoteOnly ? 'quote' : 'proof'}.</p>
    </>
  );
}

export function PaymentBody({ c }: { c: CheckoutState }) {
  return (
    <div style={{ marginTop: 22 }}>
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>Payment</div>
      <div className={k('co-opt')} role="radiogroup" aria-label="Payment">
        {PAY.map(([v, t, l]) => (
          <Radio key={v} on={c.pay === v} pick={() => c.setPay(v)} title={t} line={l} />
        ))}
      </div>
      {c.pay === 'po' && (
        <div className={k('co-f2')} style={{ marginTop: 14 }}>
          <Field label="PO number" error={c.err.po}>
            <input value={c.po} maxLength={40} placeholder="PO-2026-118" onChange={(e) => c.setPo(e.target.value)} />
          </Field>
          <span />
        </div>
      )}
    </div>
  );
}

/** A done step's one-line summary. */
export function summaryOf(i: number, c: CheckoutState) {
  if (i === 0) return `${c.who.name} · ${c.who.email}\n${c.who.organization}${c.who.type ? ` · ${c.who.type}` : ''}`;
  if (i === 1) {
    const saved = c.delivery.book?.addresses.find((x) => x.id === c.delivery.choice);
    const a = saved ?? c.delivery.draft;
    return `${[a.line1, a.line2, a.city].filter(Boolean).join(', ')}, ${a.state} ${a.postalCode}${c.inHands ? `\nIn hand by ${dayWords(new Date(`${c.inHands}T12:00`))}` : ''}`;
  }
  if (i === 2) return c.chosen ? `${c.chosen.name} · ${c.chosen.at ? `arrives by ${dayWords(c.chosen.at)}` : 'date confirmed on your quote'}` : '';
  return '';
}
