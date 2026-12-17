'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { HdOffer } from './hdPrice';
import b from './buy.module.css';

type Props = { albumName: string; count: number; offer: HdOffer; onClose: () => void };

/**
 * Review and Pay (the design's checkout): the picked photos at their best price, a coupon box and the total. Online
 * payment for HD files isn't connected yet, so Pay is off and says so; nothing is charged or sent.
 */
export default function ReviewPay({ albumName, count, offer, onClose }: Props) {
  const [coupon, setCoupon] = useState('');
  const [note, setNote] = useState('');
  const back = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    back.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  const apply = (e: FormEvent) => {
    e.preventDefault();
    setNote(coupon.trim() ? 'Coupons are checked when you pay. Online payment isn’t connected yet.' : 'Enter a coupon code.');
  };

  return (
    <div className={b.mask} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={b.dialog} role="dialog" aria-modal="true" aria-labelledby="review-pay-title">
        <span className={b.kicker}>{albumName}</span>
        <h2 id="review-pay-title">Review and Pay</h2>
        <div className={b.lines}>
          <div className={b.line}>
            <span>{offer.plain ? `${offer.label} · full size, no watermark` : `${offer.label} · ${count} HD photos`}</span>
            <strong>${offer.total.toFixed(2)}</strong>
          </div>
          <form className={b.coupon} onSubmit={apply}>
            <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code" maxLength={20} />
            <button type="submit">Apply</button>
          </form>
          {note && (
            <p className={b.note} role="status">
              {note}
            </p>
          )}
          <div className={`${b.line} ${b.total}`}>
            <span>Total</span>
            <strong>${offer.total.toFixed(2)}</strong>
          </div>
        </div>
        <p className={b.off}>Online payment for HD files isn’t connected yet, so nothing can be charged. Your picks stay on this device for this visit.</p>
        <div className={b.actions}>
          <button ref={back} type="button" className={b.secondary} onClick={onClose}>
            Back to Photos
          </button>
          <button type="button" className={b.pay} disabled>
            Pay ${offer.total.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
}
