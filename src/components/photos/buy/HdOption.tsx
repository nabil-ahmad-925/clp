'use client';

import Link from 'next/link';
import type { HdPrices } from '@/content/albums';
import { albumHref } from '../albumMeta';
import { togglePick, useHdPicks } from './hdPicks';
import b from './buy.module.css';

/**
 * A photo's HD download (the design's "HD download · Full size, no watermark"): picks it with the album's other picks,
 * at one photo's price; the album page shows the best price for them all and Review and Pay.
 */
export default function HdOption({ albumId, photoId, prices }: { albumId: string; photoId: string; prices: HdPrices }) {
  const picks = useHdPicks(albumId);
  const on = picks.includes(photoId);
  return (
    <>
      <button type="button" className={b.hdOption} aria-pressed={on} onClick={() => togglePick(albumId, photoId)}>
        <span>
          <strong>HD Download</strong>
          Full size, no watermark
        </span>
        <strong>{on ? 'Picked ✓' : `$${prices.tiers[0]}`}</strong>
      </button>
      {picks.length > 0 && (
        <p className={b.note}>
          {picks.length} picked in this album.{' '}
          <Link href={albumHref(albumId)}>See the Best Price and Pay</Link>
        </p>
      )}
    </>
  );
}
