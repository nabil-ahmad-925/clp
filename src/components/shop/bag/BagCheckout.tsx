'use client';
/* eslint-disable @next/next/no-img-element -- each line's mockup, as uploaded. */

import Link from 'next/link';
import type { BulkRequest } from '@/content/bulk';
import { shopHref } from '@/content/storefront';
import { money, type WsItem } from '@/content/wholesale';
import type { StudioBrand } from '../useStudio';
import { openBag, useBag } from './bagStore';
import CheckoutDone from './CheckoutDone';
import CheckoutSide from './CheckoutSide';
import { ContactBody, DeliveryBody, PaymentBody, ShippingBody, summaryOf } from './CheckoutSteps';
import { k } from './k';
import { useCheckout, type CheckoutState } from './useCheckout';

/**
 * Checkout (the design's v17b cCheckout, ?view=bulk&checkout=1): Contact & team (guests) or Your account (partners,
 * done), Delivery (address and in-hands date), Shipping (the arrival date for each speed), Review (each item; a
 * partner's priced items pick how to pay), then everything goes to CLP's Wholesale desk. A free proof comes before
 * anything is made, so nothing is charged here.
 */
const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12 5 5 9-10" />
  </svg>
);

function Review({ c }: { c: CheckoutState }) {
  const bag = useBag();
  const label = c.quoteOnly ? 'Submit Quote Request' : `${c.t.quoted ? 'Place Order & Request Quote' : 'Place Order'} · ${money(c.t.sub)}`;
  return (
    <>
      {bag.map((l) => (
        <div key={l.key} className={k('co-it')}>
          <span className={k('im')}>{l.view.mockup ? <img src={l.view.mockup} alt="" /> : <i style={{ background: l.view.color || '#111' }} />}</span>
          <div>
            <b>{l.view.name}</b>
            <div className={k('m')}>
              <strong>{[l.view.colorName, l.view.sizes || `${l.view.total} pieces`].filter(Boolean).join(' · ')}</strong>
            </div>
            <div className={k('m')}>{l.view.art ? `${l.view.studio ? 'Studio design' : 'Art'}: ${l.view.art}` : 'No artwork yet · our designers will help'}</div>
          </div>
          <div className={k('p')}>
            {c.guest || l.kind !== 'order' || l.view.estimate === null ? 'Quoted' : money(l.view.estimate)}
            <small>{l.view.total} pcs</small>
          </div>
        </div>
      ))}
      {!c.quoteOnly && <PaymentBody c={c} />}
      <p className={k('co-note')}>
        {c.t.quoted ? `${c.t.quoted === bag.length ? 'We' : 'For quoted items, we'} reply with prices within 1 business day. ` : ''}You approve a free proof before anything is made.
      </p>
      {c.s.error && (
        <p className={k('co-err')} role="alert">
          {c.s.error}
        </p>
      )}
      <div className={k('co-nx')}>
        <button type="button" className={k('co-btn big')} disabled={Boolean(c.s.busy)} onClick={() => void c.submit()}>
          {c.s.busy || label}
        </button>
      </div>
    </>
  );
}

export default function BagCheckout({ studio, place, items, onSent }: { studio: StudioBrand; place: string; items: (id: string) => WsItem | undefined; onSent: (r: BulkRequest) => void }) {
  const bag = useBag();
  const c = useCheckout(bag, items, studio, place, onSent);
  if (c.s.sent) return <CheckoutDone sent={c.s.sent} email={c.partner ? (studio.user?.email ?? '') : c.who.email.trim()} at={c.chosen?.at ?? null} ship={c.chosen?.name ?? 'Standard'} />;
  if (!bag.length) {
    return (
      <div className={k('wrap co')}>
        <div className={k('co-done')}>
          <h1>Nothing to Check Out</h1>
          <p className={k('sub')}>Your quote requests are empty.</p>
          <div style={{ marginTop: 24 }}>
            <Link href={shopHref({ view: 'bulk' })} className={k('co-btn')} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
              Browse Wholesale
            </Link>
          </div>
        </div>
      </div>
    );
  }
  const names = c.guest ? ['Contact & Team', 'Delivery', 'Shipping', 'Review & Submit'] : ['Your Account', 'Delivery', 'Shipping', 'Review & Order'];
  const body = [ContactBody, DeliveryBody, ShippingBody];
  return (
    <div className={k('wrap co')}>
      <div className={k('c-bc')}>
        <Link href={shopHref({ view: 'bulk' })}>Wholesale</Link> › <a onClick={openBag}>Quote Requests</a> › <span>Checkout</span>
      </div>
      <h1>{c.quoteOnly ? 'Request a Quote' : 'Checkout'}</h1>
      <p className={k('sub')}>{c.guest ? 'Tell us who you are and where it goes. No payment needed.' : 'Your saved details are filled in. Check delivery and shipping, then place your order.'}</p>
      <div className={k('co-g')}>
        <div>
          {names.map((nm, i) => {
            const st = i === 0 && !c.guest ? 'ok' : i < c.step ? 'ok' : i === c.step ? 'on' : 'todo';
            const Body = body[i];
            return (
              <section key={nm} className={k('co-st', st)} aria-label={nm}>
                <div className={k('co-sh')}>
                  <i>{st === 'ok' ? <Tick /> : i + (c.guest ? 1 : 0)}</i>
                  <h2>{nm}</h2>
                  {st === 'ok' && (c.guest || i > 0) && (
                    <button type="button" className={k('ed')} aria-label={`Edit ${nm}`} onClick={() => c.setStep(i)}>
                      Edit
                    </button>
                  )}
                </div>
                {i === 0 && !c.guest ? (
                  <div className={k('co-bd')} style={{ paddingTop: 0 }}>
                    <div className={k('co-acct')}>
                      <span className={k('av')}>{(studio.user?.name ?? 'P').slice(0, 2).toUpperCase()}</span>
                      <span>
                        <b>{[studio.user?.name, studio.name].filter(Boolean).join(' · ')}</b>
                        <br />
                        <span style={{ fontSize: 14, color: '#555' }}>{studio.user?.email} · Partner account</span>
                      </span>
                    </div>
                  </div>
                ) : st === 'ok' ? (
                  <div className={k('co-sum')} style={{ whiteSpace: 'pre-line' }}>
                    {summaryOf(i, c)}
                  </div>
                ) : st === 'on' ? (
                  <div className={k('co-bd')}>
                    {Body ? <Body c={c} /> : <Review c={c} />}
                    {i < 3 && (
                      <div className={k('co-nx')}>
                        <button type="button" className={k('co-btn')} onClick={c.next}>
                          Continue to {names[i + 1]}
                        </button>
                      </div>
                    )}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
        <CheckoutSide c={c} items={items} />
      </div>
    </div>
  );
}
