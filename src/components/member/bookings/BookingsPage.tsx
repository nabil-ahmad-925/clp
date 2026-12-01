'use client';

import Link from 'next/link';
import { useState } from 'react';
import { cancelMemberBooking, fetchBookings, type MemberBooking } from '@/content/member';
import ConfirmDialog from '../ConfirmDialog';
import { dayLabel } from '../format';
import { LoadError, PageHead, ShowMore, SkeletonRows, useToast } from '../parts';
import p from '../page.module.css';
import { useMemberPages } from '../useMemberPages';
import BookingRow from './BookingRow';

/**
 * My Bookings (T307): every booking made with the account's email, newest booked first, read page by page from the
 * API. Ticket opens the guest's ticket (where they sign what's missing); Cancel uses the booking's own link, up to its
 * free-cancellation day.
 */
export default function BookingsPage() {
  const { items, next, more, loadingMore, moreError, error, retry } = useMemberPages(fetchBookings);
  const [cancelling, setCancelling] = useState<MemberBooking | null>(null);
  const [busy, setBusy] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const toast = useToast();

  const confirmCancel = async () => {
    if (!cancelling) return;
    setBusy(true);
    setCancelError('');
    try {
      await cancelMemberBooking(cancelling);
      toast.show(`${cancelling.title} cancelled · the host is told`);
      setCancelling(null);
      retry();
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Couldn’t cancel. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead title="My Bookings" sub="Everything your household booked. Receipts show who sold it and any fees." />
      {error && <LoadError message={error} onRetry={retry} />}
      {!error && (
        <div className={p.card}>
          {!items ? (
            <SkeletonRows rows={4} />
          ) : !items.length ? (
            <div className={p.empty}>
              <b>No bookings yet</b>
              Bookings made with this account’s email show here.{' '}
              <Link href="/experiences/" className={p.strong}>
                Find Experiences
              </Link>
            </div>
          ) : (
            <>
              <table className={p.table}>
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Who</th>
                    <th>When</th>
                    <th>Sold By</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Ticket</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((b) => (
                    <BookingRow key={b.id} booking={b} onCancel={setCancelling} />
                  ))}
                </tbody>
              </table>
              {loadingMore && <SkeletonRows rows={2} />}
              <ShowMore next={next} loading={loadingMore} error={moreError} onMore={() => void more()} />
            </>
          )}
        </div>
      )}
      {cancelling && (
        <ConfirmDialog
          title="Cancel This Booking?"
          text={`${cancelling.title} on ${dayLabel(cancelling.date)}. Free to cancel until ${dayLabel(cancelling.cancelBy)}. The host is told and your spots open up for others.`}
          confirm="Cancel Booking"
          busy={busy}
          error={cancelError}
          onConfirm={() => void confirmCancel()}
          onClose={() => {
            setCancelling(null);
            setCancelError('');
          }}
        />
      )}
      {toast.node}
    </>
  );
}
