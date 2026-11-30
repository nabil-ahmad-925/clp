'use client';

import Link from 'next/link';
import { shopHref } from '@/content/storefront';
import { requestAnchor } from '../useScrollToRequest';
import { k } from './k';
import { dayWords } from './shipping';
import type { Sent } from './useBagSend';

const BTN = { display: 'inline-flex', alignItems: 'center', textDecoration: 'none' } as const;

/** After checkout (the design's co-done): what was sent, its references, and the three steps that follow. */
export default function CheckoutDone({ sent, email, at, ship }: { sent: Sent; email: string; at: Date | null; ship: string }) {
  const refs = sent.items.map((r) => r.ref).filter(Boolean);
  const order = sent.items.find((r) => r.kind === 'order');
  const sentList = shopHref({ view: 'bulk', reqs: '1' });
  const next: [string, string, string][] = [
    ['1 BUSINESS DAY', 'Free Proof', 'Our designers place your art and send a proof to approve.'],
    ['YOU APPROVE', sent.orders ? 'We Start Production' : 'Your Quote', 'Nothing is made or charged until you say yes.'],
    ['ARRIVES BY', at ? dayWords(at) : 'On Your Quote', `${ship} shipping.`],
  ];
  return (
    <div className={k('wrap co')}>
      <div className={k('co-done')}>
        <div className={k('ck')}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m5 12 5 5 9-10" />
          </svg>
        </div>
        <h1>{sent.orders ? 'Order Placed' : 'Quote Request Sent'}</h1>
        <p className={k('sub')}>
          {sent.orders ? 'Thanks! We’re preparing your proof now.' : 'Thanks! We’ll reply with pricing and a free proof within 1 business day.'}
          {email ? ` A confirmation is on its way to ${email}.` : ''}
        </p>
        <span className={k('ref')}>
          {sent.orders ? 'Order' : 'Request'} {sent.ref}
          {refs.length ? ` · ${refs.join(', ')}` : ''}
        </span>
        <div className={k('co-next')}>
          {next.map(([i, b, s]) => (
            <div key={i}>
              <i>{i}</i>
              <b>{b}</b>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <div className={k('doneBtns')}>
          {order ? (
            // The design's Track this order: the order on Quote Requests, with its tracker.
            <Link href={`${sentList}#${requestAnchor(order.id)}`} className={k('co-btn')} style={BTN}>
              Track This Order
            </Link>
          ) : (
            <Link href={shopHref({ view: 'bulk' })} className={k('co-btn')} style={BTN}>
              Keep Shopping
            </Link>
          )}
          <Link href={order ? shopHref({ view: 'bulk' }) : sentList} className={k('co-btn l')} style={BTN}>
            {order ? 'Keep Shopping' : 'View Sent Requests'}
          </Link>
        </div>
      </div>
    </div>
  );
}
