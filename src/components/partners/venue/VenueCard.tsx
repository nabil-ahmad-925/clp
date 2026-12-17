import type { ReactNode } from 'react';
import { bookingMoney } from '@/content/bookingPrice';
import VenueArt from './VenueArt';
import v from './venue.module.css';

export type VenueCardData = { tag: string; title: string; line: string; price: number; unit: string; type?: string; party?: boolean };

/** A space or party package as a card; `children`: its button or link. */
export default function VenueCard({ card: c, children }: { card: VenueCardData; children: ReactNode }) {
  return (
    <article className={v.card}>
      <div className={v.image}>
        <VenueArt name={c.title} type={c.type} party={c.party} />
        <span className={v.tag}>{c.tag}</span>
      </div>
      <div className={v.body}>
        <h3 className={v.title}>{c.title}</h3>
        {c.line && <span className={v.line}>{c.line}</span>}
        <span className={v.price}>
          {bookingMoney(c.price)} <small>/ {c.unit}</small>
        </span>
        {children}
      </div>
    </article>
  );
}
