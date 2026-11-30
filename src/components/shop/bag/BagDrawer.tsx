'use client';
/* eslint-disable @next/next/no-img-element -- the mockup each line was set up with, as uploaded. */

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shopHref } from '@/content/storefront';
import { money, type WsItem } from '@/content/wholesale';
import { allQuote, bagTotals, tooOld, type BagLine } from '@/content/wsBag';
import { changeBag, onOpenBag, useBag, useBagError } from './bagStore';
import { k } from './k';
import { setSplit, useSplit } from './split';
import ItemThumb from './ItemThumb';
import TeamsAlsoAdd from './TeamsAlsoAdd';

/**
 * Quote requests (the design's v17b drawer): each item as it was set up (the design studio's Add to Order), what they
 * come to (partner pricing; a guest's are all quoted), and Checkout, or Request a Quote when everything is quoted.
 * The requests already sent are one link away (the existing Quote Requests page). Opened from the Quote Requests
 * button and from Add to Order.
 */
export function BagDrawerHost({ partner, sent, items }: { partner: boolean; sent: number; items: WsItem[] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => onOpenBag(() => setOpen(true)), []);
  return open ? <BagDrawer partner={partner} sent={sent} items={items} onClose={() => setOpen(false)} /> : null;
}

function meta(l: BagLine, guest: boolean) {
  const out = [[l.view.colorName, l.view.sizes || `${l.view.total.toLocaleString('en-US')} pieces`].filter(Boolean).join(' · ')];
  out.push(l.view.art ? (l.view.studio ? `Studio design: ${l.view.art}` : `Art: ${l.view.art}`) : 'No artwork yet · our designers will help');
  if (!l.view.sizes) out.push(l.view.studio || l.view.art ? 'Sizes confirmed on your proof' : 'Starter quantity · sizes confirmed on your proof');
  if (guest && tooOld(l)) out.push('Set up a while ago: open it and add it again so its pictures come with it');
  return out;
}

function Line({ l, item, guest, close }: { l: BagLine; item?: WsItem; guest: boolean; close: () => void }) {
  const priced = !guest && l.kind === 'order' && l.view.estimate !== null;
  return (
    <div className={k('qbg-it')}>
      <span className={k('qbg-im')}>{l.view.mockup ? <img src={l.view.mockup} alt="" loading="lazy" /> : item ? <ItemThumb item={item} color={l.view.color} /> : <i style={{ background: l.view.color || '#111' }} />}</span>
      <div>
        <b>{l.view.name}</b>
        {meta(l, guest).map((m) => (
          <div key={m} className={k('m')}>
            {m}
          </div>
        ))}
        <div className={k('a')}>
          <Link href={shopHref({ view: 'bulk', item: l.itemId, ...(l.view.studio ? { studio: '1' } : {}) })} onClick={close}>
            Edit
          </Link>
          <button type="button" aria-label={`Remove ${l.view.name}`} onClick={() => void changeBag((all) => all.filter((x) => x.key !== l.key))}>
            Remove
          </button>
        </div>
      </div>
      <div className={k('p')}>
        {priced ? money(l.view.estimate ?? 0) : 'Quoted'}
        <small>{priced ? `${money((l.view.estimate ?? 0) / Math.max(1, l.view.total))}/ea` : 'within 1 day'}</small>
      </div>
    </div>
  );
}

/** Several items: ship them together, or each when it's ready (the design's v19 drawer). */
function ShipSplit() {
  const v = useSplit();
  return (
    <div className={k('qbg-dl')}>
      <div className={k('seg19')} role="radiogroup" aria-label="How to ship">
        {(['together', 'each'] as const).map((x) => (
          <button key={x} type="button" role="radio" aria-checked={v === x} className={k(v === x && 'on')} onClick={() => setSplit(x)}>
            {x === 'together' ? 'Ship Together' : 'Ship Each When Ready'}
          </button>
        ))}
      </div>
      <p>{v === 'each' ? 'Each item ships as soon as it’s made. Shipping for each is in your quote.' : 'One date, with the slowest item.'}</p>
    </div>
  );
}

function BagDrawer({ partner, sent, items, onClose }: { partner: boolean; sent: number; items: WsItem[]; onClose: () => void }) {
  const bag = useBag();
  const error = useBagError();
  const close = useRef<HTMLButtonElement>(null);
  const guest = !partner;
  const t = bagTotals(bag, guest);
  const quoteOnly = allQuote(bag, guest);
  useEffect(() => {
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return createPortal(
    <div className={k('scrim')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className={k('cart')} role="dialog" aria-modal="true" aria-label="Quote requests">
        <div className={k('qbg-h')}>
          <b>
            Quote Requests
            <small>
              {bag.length} {bag.length === 1 ? 'item' : 'items'}
              {guest ? ' · we reply within 1 business day' : ' · partner pricing'}
            </small>
          </b>
          <button ref={close} type="button" className={k('qbg-x')} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className={k('qbg-bd')}>
          {sent > 0 && (
            <div className={k('qbg-sent')}>
              <span>
                {sent} {sent === 1 ? 'request' : 'requests'} already sent
              </span>
              <Link href={shopHref({ view: 'bulk', reqs: '1' })} onClick={onClose}>
                View Sent Requests
              </Link>
            </div>
          )}
          {error && <p className={k('qbg-err')}>{error}</p>}
          {bag.length ? (
            <>
              {bag.map((l) => (
                <Line key={l.key} l={l} item={items.find((i) => i.id === l.itemId)} guest={guest} close={onClose} />
              ))}
              <TeamsAlsoAdd bag={bag} items={items} guest={guest} close={onClose} />
            </>
          ) : (
            <div className={k('qbg-e')}>
              <b>Nothing Here Yet</b>
              <p>Add items from the design studio, Quick Look or your favorites.</p>
              <Link href={shopHref({ view: 'bulk' })} onClick={onClose} className={k('co-btn')} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                Browse Wholesale
              </Link>
            </div>
          )}
        </div>
        {bag.length > 0 && (
          <div className={k('qbg-ft')}>
            {guest ? (
              <div className={k('qbg-r')}>
                <span>
                  {bag.length} {bag.length === 1 ? 'item' : 'items'} to quote
                </span>
                <span>Free proof</span>
              </div>
            ) : (
              <>
                <div className={k('qbg-r')}>
                  <span>Subtotal{t.quoted ? ' (priced items)' : ''}</span>
                  <span>{money(t.sub)}</span>
                </div>
                {t.quoted > 0 && (
                  <div className={k('qbg-r')}>
                    <span>
                      {t.quoted} {t.quoted > 1 ? 'items' : 'item'} quoted
                    </span>
                    <span>Within 1 business day</span>
                  </div>
                )}
                <div className={k('qbg-r')}>
                  <span>Shipping</span>
                  <span>Chosen at checkout</span>
                </div>
              </>
            )}
            {bag.length > 1 && <ShipSplit />}
            <Link href={shopHref({ view: 'bulk', checkout: '1' })} className={k('qbg-go')} onClick={onClose} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
              {quoteOnly ? 'Request a Quote' : 'Checkout'}
            </Link>
            <p>{quoteOnly ? 'Next: your contact and delivery details. No payment needed.' : 'Next: delivery, shipping and payment. You approve a free proof first.'}</p>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}
