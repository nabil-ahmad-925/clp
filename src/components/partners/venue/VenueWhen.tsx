import type { FreeState } from './useVenue';
import { addDays, clockText, dayText, nextDays, todayEt } from './venuePrice';
import b from '@/components/sections/BookingModal.module.css';
import v from './venue.module.css';

type Props = { runs: number[] | null; date: string; time: string; free: FreeState; onDate: (d: string) => void; onTime: (t: string) => void };

/** "Pick a date" and the smart times of that day: taken ones stay on show, struck through, with why. */
export default function VenueWhen({ runs, date, time, free, onDate, onTime }: Props) {
  const today = todayEt();
  const chips = nextDays(today, runs);
  const { answer } = free;
  return (
    <>
      <div className={v.block}>
        <span className={b.label}>Pick a Date</span>
        <div className={v.chips}>
          {chips.map((d) => (
            <button key={d} type="button" className={v.chip} aria-pressed={d === date} onClick={() => onDate(d)}>
              {dayText(d)}
            </button>
          ))}
          <input className={`${b.input} ${v.date}`} type="date" aria-label="Another day" min={today} max={addDays(today, 365)} value={date} onChange={(e) => onDate(e.target.value)} />
        </div>
      </div>
      <div className={v.block}>
        <span className={b.label}>Smart Times</span>
        <span className={b.hint}>Only when the space and staff are free</span>
        {!date ? (
          <span className={b.hint}>Pick a date to see its times.</span>
        ) : free.loading ? (
          <div className={v.chips} role="status" aria-label="Loading the times">
            {[1, 2, 3].map((i) => (
              <span key={i} className={v.bone} />
            ))}
          </div>
        ) : free.error ? (
          <span className={b.hint} role="alert">
            {free.error}{' '}
            <button type="button" className={v.link} onClick={free.reload}>
              Try Again
            </button>
          </span>
        ) : answer?.closed ? (
          <span className={b.hint}>Closed for {answer.closed.name}. Pick another day.</span>
        ) : !answer?.slots.length ? (
          <span className={b.hint}>No times on this day. Pick another.</span>
        ) : (
          <div className={v.chips}>
            {answer.slots.map((x) => (
              <button key={x.time} type="button" className={v.chip} aria-pressed={x.time === time} disabled={!x.free} title={x.why} onClick={() => onTime(x.time)}>
                {clockText(x.time)}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
