'use client';

import { useState } from 'react';
import type { HdPrices } from '@/content/albums';
import { bestHdPrice } from './hdPrice';
import { writePicks } from './hdPicks';
import ReviewPay from './ReviewPay';
import b from './buy.module.css';

type Props = { albumId: string; albumName: string; picks: string[]; prices: HdPrices; allOfSearch: boolean };

/**
 * The bar over the bottom of an album while photos are picked in HD (the design's): how many, the best price for
 * them, Clear, and Review and Pay.
 */
export default function PickBar({ albumId, albumName, picks, prices, allOfSearch }: Props) {
  const [review, setReview] = useState(false);
  if (!picks.length) return null;
  const offer = bestHdPrice(picks.length, prices, allOfSearch);
  return (
    <>
      <div className={b.bar} role="region" aria-label="Picked photos">
        <div className={b.barText}>
          <strong>{picks.length} selected</strong>
          <span>
            Best price ${offer.total}
            {offer.plain ? '' : ` · ${offer.label}`}
          </span>
        </div>
        <button type="button" className={b.clear} onClick={() => writePicks(albumId, [])}>
          Clear
        </button>
        <button type="button" className={b.pay} onClick={() => setReview(true)}>
          Review and Pay
        </button>
      </div>
      {review && <ReviewPay albumName={albumName} count={picks.length} offer={offer} onClose={() => setReview(false)} />}
    </>
  );
}
