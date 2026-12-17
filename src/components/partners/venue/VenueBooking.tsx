'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useSiteUser } from '@/components/account/useSiteUser';
import BookingTotal from '@/components/sections/booking/BookingTotal';
import b from '@/components/sections/BookingModal.module.css';
import { bookingMoney } from '@/content/bookingPrice';
import { WAIVER_URL } from '@/content/documents';
import { PartnerApiError } from '@/content/partnerPages';
import { bookParty, requestRental, type Booked, type Venue, type VenuePackage, type VenueSpace } from '@/content/venue';
import { useFreeTimes } from './useVenue';
import VenueArt from './VenueArt';
import VenueDone from './VenueDone';
import { HoursField, PartyFields, RentalFields } from './VenueFields';
import { missingOf, partyBody, rentalBody, startForm, type VenueForm } from './venueForm';
import { partyLines, rentalLines, sumOf } from './venuePrice';
import VenueWhen from './VenueWhen';
import v from './venue.module.css';

/** The answers that mean the times on show are old. */
const TAKEN = ['TAKEN', 'CLOSED_DAY'];

/** Books a party or asks for a space (design: bookPop): the picture, the day and its smart times, the details, the price. */
export default function VenueBooking({ venue, space, pack, onStale, onClose }: { venue: Venue; space?: VenueSpace; pack?: VenuePackage; onStale: () => void; onClose: () => void }) {
  const { partner } = venue;
  const user = useSiteUser();
  const [form, setForm] = useState<VenueForm>(() => startForm(user, pack));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState<Booked | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const set = (patch: Partial<VenueForm>) => setForm((f) => ({ ...f, ...patch }));
  const free = useFreeTimes(partner.slug, form.date, pack?.id ?? '', space?.id ?? '', form.hours);

  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    document.body.classList.add('menu-open');
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const title = pack?.name ?? space?.name ?? '';
  const guests = Math.max(0, Math.floor(Number(form.guests) || 0));
  const lines = pack ? partyLines(pack, guests, form.addons) : space ? rentalLines(space, form.hours) : [];
  const missing = missingOf(form, pack);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (missing || sending) return;
    setSending(true);
    setError('');
    try {
      setBooked(pack ? await bookParty(partyBody(partner.slug, form, pack)) : await requestRental(rentalBody(partner.slug, form, space!)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send it. Please try again.');
      const code = err instanceof PartnerApiError ? err.code : '';
      if (code && TAKEN.includes(code)) {
        set({ time: '' });
        free.reload();
      }
      if (code === 'DISCOUNT_CHANGED') onStale();
    } finally {
      setSending(false);
    }
  }

  return createPortal(
    <div className={b.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className={b.dialog} role="dialog" aria-modal="true" aria-label={`Book ${title}`} tabIndex={-1}>
        <button type="button" className={b.close} aria-label="Close" onClick={onClose}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className={b.photo}>
          <div className={v.art}>
            <VenueArt name={title} type={space?.type} party={Boolean(pack)} />
          </div>
          <span className={b.photoShade} aria-hidden />
          <div className={b.photoText}>
            <span className={b.badge}>{pack ? pack.kind.toUpperCase() : 'CLP PARTNER'}</span>
            <span className={b.photoProvider}>Sold by {partner.name}</span>
            <span className={b.photoTitle}>{title}</span>
            <span className={b.photoMeta}>{pack ? `${pack.guestsMin}–${pack.guestsMax} guests${pack.ages ? ` · ages ${pack.ages}` : ''}` : space?.type}</span>
          </div>
        </div>
        <div className={b.panel}>
          {booked ? (
            <VenueDone booked={booked} party={Boolean(pack)} title={title} host={partner.name} onClose={onClose} />
          ) : (
            <form className={b.step} onSubmit={send}>
              <div className={b.body} data-scroll>
                <div className={b.stack}>
                  {pack && pack.includes.length > 0 && (
                    <div className={v.block}>
                      <span className={b.label}>Includes</span>
                      <p className={v.includes}>{pack.includes.join(' · ')}</p>
                    </div>
                  )}
                  {space && <HoursField of={space} form={form} set={set} />}
                  <VenueWhen runs={pack?.days ?? null} date={form.date} time={form.time} free={free} onDate={(date) => set({ date, time: '' })} onTime={(time) => set({ time })} />
                  {pack ? <PartyFields of={pack} form={form} set={set} /> : <RentalFields form={form} set={set} />}
                  <div className={v.block}>
                    <span className={b.label}>Your Details</span>
                    <div className={b.fields}>
                      <label className={b.field}>
                        Full name
                        <input className={b.input} autoComplete="name" maxLength={120} value={form.name} onChange={(e) => set({ name: e.target.value })} />
                      </label>
                      <label className={b.field}>
                        Email
                        <input className={b.input} type="email" autoComplete="email" maxLength={200} value={form.email} onChange={(e) => set({ email: e.target.value })} />
                      </label>
                      <label className={b.field}>
                        Phone (optional)
                        <input className={b.input} type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
                      </label>
                      <label className={`${b.field} ${b.fieldWide}`}>
                        Anything the host should know? (optional)
                        <textarea className={b.input} rows={2} maxLength={1000} value={form.note} onChange={(e) => set({ note: e.target.value })} />
                      </label>
                      {/* Not for people: bots fill it in. */}
                      <input className={b.trap} tabIndex={-1} autoComplete="off" aria-hidden value={form.website} onChange={(e) => set({ website: e.target.value })} />
                    </div>
                  </div>
                  <label className={b.check}>
                    <input type="checkbox" checked={form.agreed} onChange={(e) => set({ agreed: e.target.checked })} />
                    <span className={b.box} aria-hidden />
                    <span>
                      I agree to the CLP{' '}
                      <a href={WAIVER_URL} target="_blank" rel="noopener">
                        Waiver &amp; Release
                      </a>{' '}
                      and{' '}
                      <Link href="/our-expectations/" target="_blank">
                        Expectations &amp; Commitment
                      </Link>
                      .{pack?.waiverName ? ` ${partner.name} also needs: ${pack.waiverName}.` : ''} Under-18s need a guardian to sign.
                    </span>
                  </label>
                </div>
              </div>
              <div className={`${b.totals} ${b.footer}`}>
                <BookingTotal lines={lines} who="" per={sumOf(lines)} count={1} pricing={pack ? venue.pricing.party : venue.pricing.rental} />
                {error && (
                  <p className={b.error} role="alert">
                    {error}
                  </p>
                )}
                <button type="submit" className={b.primary} disabled={Boolean(missing) || sending}>
                  {sending ? 'Sending…' : pack ? 'Book a Party' : 'Send Request'}
                </button>
                <span className={b.hint}>{missing || `No payment online: you pay ${partner.name} directly${pack?.deposit ? `, ${bookingMoney(pack.deposit)} deposit first` : ''}.`}</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
