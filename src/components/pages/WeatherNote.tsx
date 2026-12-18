import type { BookingConfirmation } from '@/content/listings';
import styles from './GuestBooking.module.css';

const longDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const GETS = { refund: 'The host refunds what you paid.', credit: 'You get a credit for the missed session.', choice: 'Reply to the host’s e-mail to choose a refund or a credit.' } as const;

/** A host's weather call on this booking: the day it moved from, or that it was called off and what the guest gets. */
export default function WeatherNote({ booking }: { booking: Pick<BookingConfirmation, 'status' | 'resolution' | 'cancelReason' | 'movedFrom'> }) {
  if (booking.movedFrom && booking.status !== 'cancelled') return <p className={styles.muted}>Moved by the host from {longDay(booking.movedFrom)}. Your spot carries over.</p>;
  if (booking.status === 'cancelled' && booking.resolution) return <p className={styles.muted}>The host called this session off{booking.cancelReason === 'weather' ? ' (weather)' : ''}. {GETS[booking.resolution]}</p>;
  return null;
}
