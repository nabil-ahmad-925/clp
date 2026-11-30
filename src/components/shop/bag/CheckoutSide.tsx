'use client';
/* eslint-disable @next/next/no-img-element -- each line's mockup, as uploaded. */

import { money, type WsItem } from '@/content/wholesale';
import { openBag, useBag } from './bagStore';
import ItemThumb from './ItemThumb';
import { k } from './k';
import type { CheckoutState } from './useCheckout';

/** Checkout's summary (the design's co-side): the items, what they come to, and what's promised. */
const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12 5 5 9-10" />
  </svg>
);

export default function CheckoutSide({ c, items }: { c: CheckoutState; items: (id: string) => WsItem | undefined }) {
  const bag = useBag();
  const row = (a: string, b: string, t = false) => (
    <div className={k(t && 't')}>
      <span>{a}</span>
      <span>{b}</span>
    </div>
  );
  return (
    <aside className={k('co-side')} aria-label="Order summary">
      <h3>
        Summary
        <button type="button" className={k('co-lnk')} onClick={openBag}>
          Edit Items
        </button>
      </h3>
      {bag.map((l) => (
        <div key={l.key} className={k('co-it')}>
          <span className={k('im')}>{l.view.mockup ? <img src={l.view.mockup} alt="" /> : items(l.itemId) ? <ItemThumb item={items(l.itemId)!} color={l.view.color} /> : <i style={{ background: l.view.color || '#111' }} />}</span>
          <div>
            <b>{l.view.name}</b>
            <div className={k('m')}>
              {l.view.total} pieces{l.view.colorName ? ` · ${l.view.colorName}` : ''}
            </div>
          </div>
          <div className={k('p')}>{c.guest || l.kind !== 'order' || l.view.estimate === null ? 'Quoted' : money(l.view.estimate)}</div>
        </div>
      ))}
      <div className={k('co-tot')}>
        {c.guest ? (
          <>
            {row('Items', `${bag.length} to quote`)}
            {row('Proof', 'Free')}
            {row('Shipping and tax', 'In your quote')}
            {row('Total', 'Quoted in 1 day', true)}
          </>
        ) : (
          <>
            {row('Subtotal', money(c.t.sub))}
            {c.t.quoted > 0 && row(`${c.t.quoted} quoted ${c.t.quoted > 1 ? 'items' : 'item'}`, 'Within 1 day')}
            {row('Decoration', 'Included')}
            {row('Shipping', c.step >= 2 ? 'In your proof' : 'Next step')}
            {row('Tax', 'On your invoice')}
            {row(`Total${c.t.quoted ? ' so far' : ''}`, money(c.t.sub), true)}
          </>
        )}
      </div>
      <div className={k('co-trust')}>
        {['Free proof before anything is made', c.guest ? 'No payment needed to request a quote' : 'Nothing is charged until you approve', 'Defects covered: we remake or refund'].map((x) => (
          <div key={x}>
            <Tick />
            <span>{x}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
