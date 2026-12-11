'use client';

import { useState } from 'react';
import { type ClpEvent, fetchClpEvents, registerForEvent } from '@/content/combines';
import { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import { useLoad } from '../useLoad';

const when = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const feeWords = (e: ClpEvent) => (e.pay === 'sponsored' ? `Free · sponsored by ${e.sponsor}` : e.fee ? `$${e.fee} · paid at check-in` : 'Free');

/** Upcoming CLP Events: register one of the family's athletes; CLP verifies the date of birth and measures at check-in. */
export default function ClpEvents() {
  const { data, error, reload } = useLoad(fetchClpEvents);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (error) return <div className={s.error}>{error}</div>;
  if (!data) return <Skeleton rows={1} />;
  const register = async (e: ClpEvent, a: { id: string; name: string }) => {
    setBusy(`${e.id}:${a.id}`);
    setMsg(null);
    try {
      const { reg } = await registerForEvent(e.id, a.id);
      setMsg({ ok: true, text: `${a.name.split(/\s+/)[0]} is registered for ${e.name} · bib #${reg.bib}${reg.pay.status === 'due' ? ` · $${reg.pay.fee} at check-in` : ''}` });
      reload();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message || 'That didn’t go through. Try again.' });
    } finally {
      setBusy('');
    }
  };
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Upcoming CLP Events</strong>
      <p className={s.small}>Combines, ID camps, showcases and testing days. CLP checks the date of birth against an ID at check-in, then measures and times. Results show as CLP Verified. Under-18s come with a guardian.</p>
      {msg && <div className={msg.ok ? s.small : s.error}>{msg.text}</div>}
      {!data.events.length && <p className={s.muted}>No CLP events coming up for your sports yet.</p>}
      {data.events.map((e) => (
        <div key={e.id} className={s.list}>
          <div className={s.row}>
            <span className={s.spacer}>
              <strong>{e.name}</strong>
              <br />
              <span className={s.small}>{`${e.kind} · ${e.sportLabel} · ${when(e.date)} · ${e.time} · ${e.venue}${e.adult ? ' · 18+ only' : ''}`}</span>
              <br />
              <span className={s.small}>{`${e.tests.join(', ')} · ${feeWords(e)}`}</span>
            </span>
          </div>
          <div className={s.row}>
            {e.registered.map((r) => (
              <span key={r.athleteId} className={`${s.pill} ${s.pillGreen}`}>{`${r.name.split(/\s+/)[0]} · Registered · Bib #${r.bib}`}</span>
            ))}
            {e.full && !e.registered.length && <span className={`${s.pill} ${s.pillAmber}`}>Full</span>}
            {!e.full &&
              e.canRegister.map((a) => (
                <button key={a.id} type="button" className={`${s.primary} ${s.sm}`} disabled={Boolean(busy)} onClick={() => void register(e, a)}>
                  {busy === `${e.id}:${a.id}` ? 'Registering…' : `Register ${a.name.split(/\s+/)[0]}`}
                </button>
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}
