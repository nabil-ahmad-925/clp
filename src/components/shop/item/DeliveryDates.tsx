'use client';

import { useEffect, useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import { cutoffToday, cutoffWords, isoDay, longDay, planOf, shortDay, verdictOf, weekdayOf, type DeliveryPlan } from '@/content/wsArrival';
import DeliveryAddress from '../DeliveryAddress';
import type { DeliveryAddressState } from '../useDeliveryAddress';
import InHandsField from './InHandsField';
import d from './delivery.module.css';

const range = ([a, b]: [Date, Date]) => (isoDay(a) === isoDay(b) ? longDay(b) : `${shortDay(a)} – ${shortDay(b)}`);

/** The time left to order and keep the date ("3 h 20 min left"), kept current. */
function useLeft(until: Date | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, [until]);
  if (!until) return '';
  const m = Math.floor((until.getTime() - now) / 60_000);
  if (m <= 0) return '';
  const h = Math.floor(m / 60);
  return h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} h left` : h ? `${h} h ${m % 60} min left` : `${m} min left`;
}

/** Ordering after today's cut-off would miss the in-hands date: the cut-off to beat (else null). */
function cutoffToKeep(item: WsItem & { measure?: number }, zip: string, inHands: string, p: DeliveryPlan) {
  const v = verdictOf(p, inHands);
  if (v.k !== 'ok' && v.k !== 'tight') return null;
  const cut = cutoffToday();
  if (!cut) return null;
  const later = planOf(item, zip, new Date(cut.getTime() + 60_000));
  return later && verdictOf(later, inHands).k === 'late' ? cut : null;
}

/**
 * The product page's Delivery (the design's): where it goes (the full address: a signed-in client's saved ones or a new
 * one) and the in-hands date, then when it's proofed, made, shipped and arrives there, and whether that makes the date.
 * Dates come from CLP's Delivery Dates when saved (the item's route, its maker's time standard or lead time), else from
 * its lead time; an item without one (or with missing shipping data) says the date comes with the quote, never a guess.
 */
export default function DeliveryDates({
  item,
  address,
  zip,
  inHands,
  onInHands,
  inHandsError,
  pieces,
}: {
  /** With made to measure's collection window (`measure`, business days) when it has one. */
  item: WsItem & { measure?: number };
  /** Deliver To (useDeliveryAddress): its fields and the in-hands date make one form. */
  address: DeliveryAddressState;
  /** The address's ZIP (or the shop's place) the dates are for. */
  zip: string;
  inHands: string;
  onInHands: (iso: string) => void;
  /** Why the date can't go yet (none: fine). */
  inHandsError: string;
  pieces: number;
}) {
  const p = planOf(item, zip);
  const cut = p ? cutoffToKeep(item, zip, inHands, p) : null;
  const left = useLeft(cut);
  const hour = cutoffWords();
  // CLP's Delivery Dates are missing something for it (a supplier's handling time): confirmed on the quote.
  const waiting = item.ship?.unknown;
  return (
    <div className={d.box} aria-labelledby="ws-delivery">
      <div className={d.head}>
        <h3 id="ws-delivery">Delivery</h3>
        <small>{item.ship && !waiting ? 'Dates follow this item’s production time' : 'Dates follow this item’s lead time'}</small>
      </div>
      <DeliveryAddress d={address} title="Deliver To">
        <InHandsField value={inHands} onChange={onInHands} error={inHandsError} />
      </DeliveryAddress>
      {!p ? (
        <div className={d.verdict} data-k="n" role="status">
          <b>We’ll confirm your date within 1 business day.</b> {waiting ? 'We’re still checking this item’s shipping times' : 'This item’s lead time isn’t set yet'}, so we won’t guess. {inHands ? `We’ll plan around ${longDay(new Date(`${inHands}T12:00`))}.` : 'Add your in-hands date and we’ll plan around it.'}
        </div>
      ) : (
        <Plan item={item} p={p} zip={zip} inHands={inHands} />
      )}
      {cut && left && (
        <div className={d.cut}>
          <b>
            Order by {hour} {weekdayOf(cut)} to keep this date
          </b>
          <span>{left}</span>
        </div>
      )}
      {p?.proofBy && (
        <div className={d.needs}>
          <span>Proof to Approve</span>
        </div>
      )}
      <p className={d.note}>
        Based on {Math.max(pieces, item.min)} {Math.max(pieces, item.min) === 1 ? 'piece' : 'pieces'}
        {p ? `, order placed by ${hour} ${weekdayOf(p.start)}` : ''}. Weekends and US holidays are skipped. Shipping is chosen at checkout.
      </p>
    </div>
  );
}

function Plan({ item, p, zip, inHands }: { item: WsItem; p: DeliveryPlan; zip: string; inHands: string }) {
  const v = verdictOf(p, inHands);
  const arrive = longDay(p.arrives[1]);
  const steps: [string, string, string, string][] = [
    ...(p.measured ? [['Measurements', `In by ${longDay(p.measured)}`, 'Each person measures from their private link', ''] as [string, string, string, string]] : []),
    ['Proof', p.proofBy ? `Approve by ${longDay(p.proofBy)}` : 'Not needed', p.proofBy ? 'Free digital proof' : 'Nothing to decorate', p.proofBy ? 'k' : ''],
    ['Production', range(p.make), item.stock === 'in' ? `${item.deco[0] ?? 'Packed'} · from stock` : `Made to order${item.deco[0] ? ` · ${item.deco[0]}` : ''}`, ''],
    ['Ships', range(p.ships), item.src === 'direct' ? 'from our maker' : 'from the warehouse', ''],
    ['Arrives', range(p.arrives), zip.length === 5 ? `Ground to ${zip}` : 'Ground · add your ZIP for exact dates', 'g'],
  ];
  return (
    <>
      <ol className={d.timeline}>
        {steps.map(([k, when, how, tone]) => (
          <li key={k} data-tone={tone}>
            <i aria-hidden />
            <b title={k}>{k}</b>
            <span>{when}</span>
            <em>{how}</em>
          </li>
        ))}
      </ol>
      {v.k === 'nodate' && (
        <div className={d.verdict} role="status">
          Arrives by <b>{arrive}</b>. Add your in-hands date to check it.
        </div>
      )}
      {v.k === 'ok' && (
        <div className={d.verdict} role="status">
          Arrives by <b>{arrive}</b> · in time{v.spare > 1 ? ` · ${v.spare} business days to spare` : ''}
        </div>
      )}
      {v.k === 'tight' && p.proofBy && (
        <div className={d.verdict} data-k="a" role="status">
          <b>Tight:</b> approve your proof by <b>{longDay(p.proofBy)}</b> to keep this date. Arrives {arrive}.
        </div>
      )}
      {v.k === 'late' && (
        <div className={d.verdict} data-k="r" role="status">
          <b>
            Misses your date by {v.by} {v.by === 1 ? 'day' : 'days'}.
          </b>{' '}
          Arrives {arrive}. Tell us in your notes and we’ll look for a faster way, or pick an item that’s in stock.
        </div>
      )}
    </>
  );
}
