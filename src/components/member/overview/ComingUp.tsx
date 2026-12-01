import Link from 'next/link';
import type { MemberBooking } from '@/content/member';
import { dateTile, timeLabel } from '../format';
import p from '../page.module.css';
import o from './overview.module.css';

/** The Overview's Coming Up: the next bookings with a date tile, who, when, where they're sold from, and the ticket. */
export default function ComingUp({ items }: { items: MemberBooking[] }) {
  return (
    <section className={p.card} aria-labelledby="coming-up">
      <div className={p.cardHead}>
        <h2 id="coming-up">Coming Up</h2>
        <Link href="/account/bookings/" className={o.link}>
          All Bookings →
        </Link>
      </div>
      {!items.length ? (
        <div className={p.empty}>
          <b>Nothing coming up</b>
          <Link href="/experiences/" className={p.strong}>
            Find Experiences
          </Link>
        </div>
      ) : (
        items.map((b) => {
          const [month, day] = dateTile(b.date);
          return (
            <div key={b.id} className={p.row}>
              <span className={o.dateTile} aria-hidden>
                <b>{month}</b>
                <span>{day}</span>
              </span>
              <div className={p.rowText} style={{ flex: 1 }}>
                <b>{b.title}</b>
                <span>{[b.who, b.startTime && timeLabel(b.startTime), `Sold by ${b.soldBy}`].filter(Boolean).join(' · ')}</span>
              </div>
              <Link href={b.ticket} className={p.pill}>
                {b.cleared === false ? 'Sign Now' : 'Ticket'}
              </Link>
            </div>
          );
        })
      )}
    </section>
  );
}
