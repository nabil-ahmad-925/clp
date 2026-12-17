import { bookedPriceNote, bookingMoney } from '@/content/bookingPrice';
import type { Booked } from '@/content/venue';
import b from '@/components/sections/BookingModal.module.css';
import { clockText, dayText } from './venuePrice';

/** After it's sent: a party is booked, a space is asked for and the host decides. Nothing is paid or e-mailed here. */
export default function VenueDone({ booked, party, title, host, onClose }: { booked: Booked; party: boolean; title: string; host: string; onClose: () => void }) {
  const note = bookedPriceNote(booked);
  return (
    <div className={b.step}>
      <div className={b.body} data-scroll>
        <div className={b.done} role="status">
          <span className={b.doneKicker}>{party ? 'BOOKED' : 'REQUEST SENT'}</span>
          <span className={b.doneTitle}>{title}</span>
          <span className={b.doneText}>
            {dayText(booked.date)} · {clockText(booked.startTime)} to {clockText(booked.endTime)}
          </span>
          <span className={b.doneText}>
            Total {bookingMoney(booked.total)}
            {note && ` · ${note}`}
          </span>
          <span className={b.doneText}>
            {party
              ? `You pay ${host} directly${booked.deposit ? `, with a ${bookingMoney(booked.deposit)} deposit` : ''}. ${host} contacts you about payment and anything else they need. Keep this reference: ${booked.id}.`
              : `${host} checks your request and answers you. The time isn’t yours until they accept it, and nothing is paid before that. Keep this reference: ${booked.id}.`}
          </span>
          <button type="button" className={b.primary} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
