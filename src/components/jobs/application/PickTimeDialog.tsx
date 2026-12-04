'use client';

import { useState, type FormEvent } from 'react';
import { dayWord, pickTime, timeWord, type Application, type ApplicationInterview } from '@/content/jobApplication';
import g from '../../pages/GuestMessages.module.css';
import s from './application.module.css';

type Props = { id: string; t: string; interview: ApplicationInterview; onClose: () => void; onDone: (app: Application, said: string) => void };

/** Pick a Time (the design's): one of the times the team offered; it's booked at once and the team is told. */
export default function PickTimeDialog({ id, t, interview, onClose, onDone }: Props) {
  const [chosen, setChosen] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const slot = interview.slots[chosen];
    if (!slot) return;
    setBusy(true);
    setError('');
    try {
      const app = await pickTime(id, t, interview.id, slot);
      onDone(app, `I picked ${dayWord(slot.date)} at ${timeWord(slot.time)}. See you then.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your time. Try again.');
      setBusy(false);
    }
  };
  return (
    <div className={g.overlay} onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form className={g.dialog} role="dialog" aria-modal="true" aria-label="Pick a time" onSubmit={submit}>
        <strong className={g.dialogTitle}>Pick a Time</strong>
        <p className={g.muted}>Times are Eastern. If none of these work, write to the team in the conversation instead.</p>
        <div className={s.options} role="radiogroup" aria-label="Times offered">
          {interview.slots.map((x, i) => (
            <label key={`${x.date}-${x.time}`} className={`${s.option} ${chosen === i ? s.optionOn : ''}`}>
              <input type="radio" name="slot" checked={chosen === i} onChange={() => setChosen(i)} />
              <span>
                <b>{dayWord(x.date)}</b> · {timeWord(x.time)}
              </span>
            </label>
          ))}
        </div>
        {error && <p className={g.error}>{error}</p>}
        <div className={g.dialogActions}>
          <button type="button" className={g.secondary} onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className={g.primary} disabled={busy}>
            {busy ? 'Saving…' : 'Confirm Time'}
          </button>
        </div>
      </form>
    </div>
  );
}
