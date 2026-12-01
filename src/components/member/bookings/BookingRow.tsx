import Link from 'next/link';
import type { MemberBooking } from '@/content/member';
import { money, whenLabel } from '../format';
import { StatusPill } from '../parts';
import p from '../page.module.css';

/** One booking in My Bookings: what, who, when, who sold it, its price, where it stands, cleared to play, Ticket and Cancel. */
export default function BookingRow({ booking: b, onCancel }: { booking: MemberBooking; onCancel: (b: MemberBooking) => void }) {
  return (
    <tr>
      <td data-label="Booking">
        <span>
          <span className={p.strong}>{b.title}</span>
          {b.subtitle && <span className={p.muted}>{b.subtitle}</span>}
        </span>
      </td>
      <td data-label="Who">{b.who}</td>
      <td data-label="When" className={p.nowrap}>
        {whenLabel(b.date, b.startTime)}
      </td>
      <td data-label="Sold By">{b.soldBy}</td>
      <td data-label="Price">{money(b.total)}</td>
      <td data-label="Status">
        <StatusPill {...b.status} />
      </td>
      <td data-label="Ticket">{b.cleared === null ? '—' : b.cleared ? <StatusPill label="✓ Cleared to Play" tone="green" /> : <StatusPill label="Not Cleared Yet" tone="red" />}</td>
      <td data-label="">
        <span className={p.actions}>
          <Link href={b.ticket} className={p.pill}>
            {b.cleared === false ? 'Sign Now' : 'Ticket'}
          </Link>
          {b.canCancel && (
            <button type="button" className={p.pill} onClick={() => onCancel(b)}>
              Cancel
            </button>
          )}
        </span>
      </td>
    </tr>
  );
}
