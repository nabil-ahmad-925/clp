'use client';

import { useEffect, useState } from 'react';
import { breaksOf, money, type WsItem } from '@/content/wholesale';
import { daysLeft, preorderTally, shortDay } from '@/content/wsKinds';
import w from '../../wholesale.module.css';
import k from './kinds.module.css';

/**
 * A pre-order product (clp-api shared/preorder-shop.mjs): when orders close, everyone's pieces so far against the
 * minimum, when they pay, the price tiers counted on all orders together (the difference refunded at close) and that it
 * ships apart from in-stock items. Ordering below is the usual quote request, kept as a pre-order.
 */
export default function PreorderBox({ item }: { item: WsItem }) {
  const pre = item.preorder!;
  const [count, setCount] = useState<{ pieces: number; orders: number } | null>(null);
  useEffect(() => {
    let live = true;
    preorderTally(item.id).then((x) => live && setCount(x.preorder), () => live && setCount(null));
    return () => {
      live = false;
    };
  }, [item.id]);
  const left = daysLeft(pre.closes);
  const pct = count ? Math.min(100, Math.round((count.pieces / Math.max(1, pre.min)) * 100)) : 0;
  const tiers = breaksOf(item).filter(([, f]) => f < 1);
  return (
    <div className={k.pre} aria-label="Pre-order">
      <div className={k.preHead}>
        <b>Pre-Order</b>
        <span>{left > 1 ? `Orders close ${shortDay(pre.closes)} · ${left} days left` : left === 1 ? `Orders close tomorrow, ${shortDay(pre.closes)}` : `Orders close today, ${shortDay(pre.closes)}`}</span>
      </div>
      {count ? (
        <div className={k.preBar}>
          <span style={{ width: `${pct}%` }} />
        </div>
      ) : (
        <div className={k.preBar} data-loading />
      )}
      <span className={w.fine}>{count ? (count.pieces >= pre.min ? `${count.pieces} pieces ordered so far. The minimum of ${pre.min} is reached, so it’s going ahead.` : `${count.pieces} of ${pre.min} pieces ordered so far. It’s made once ${pre.min} are ordered.`) : `It’s made once ${pre.min} pieces are ordered.`}</span>
      {tiers.length > 0 && pre.refundTiers && (
        <span className={w.fine}>
          Price drops for everyone as orders add up: {tiers.map(([q, f]) => `${q}+ ${money(item.price * f)}`).join(' · ')}. If everyone’s orders reach a lower price, we refund the difference when orders close.
        </span>
      )}
      <span className={w.fine}>
        {pre.pay === 'close' ? 'You pay when orders close.' : 'You pay when you order.'} {pre.apart ? 'It ships on its own, apart from any in-stock items.' : ''}
      </span>
    </div>
  );
}
