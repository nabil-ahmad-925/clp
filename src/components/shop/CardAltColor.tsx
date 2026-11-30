'use client';
/* eslint-disable @next/next/no-img-element -- CLP's photo of the item in that color, as uploaded. */

import type { WsItem } from '@/content/wholesale';
import { colorPhotoOf } from '@/content/wsStock';
import c from './wsCard.module.css';

/**
 * The card's second color on hover (the design's l-card .l2 layer): the item in its next color fades in over the
 * first. CLP's photo of that color when there is one (cards showing photos), else the same mockup in that color.
 * Nothing when the item has one color, or CLP set its own hover photo (that one shows instead).
 */
export const nextColor = (item: WsItem, color: string) => {
  const list = item.colors;
  if (list.length < 2) return '';
  const i = list.findIndex((x) => x.toUpperCase() === color.toUpperCase());
  return list[(i + 1) % list.length] ?? '';
};

export default function CardAltColor({ item, alt, photo, mock, full = false, backing }: { item: WsItem; alt: string; photo: boolean; mock: React.ReactNode; full?: boolean; backing?: string }) {
  if (!alt) return null;
  const pic = photo ? colorPhotoOf(item, alt) : '';
  if (photo && !pic) return null;
  return (
    <span className={c.alt} style={backing ? { background: backing } : undefined} aria-hidden>
      {pic ? <img src={pic} alt="" className={c.altPhoto} loading="lazy" /> : <span className={full ? `${c.art} ${c.full}` : c.art}>{mock}</span>}
    </span>
  );
}
