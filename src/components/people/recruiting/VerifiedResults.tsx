'use client';

import { useCallback, useState } from 'react';
import { askCorrection, fetchMyResults } from '@/content/combines';
import { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import { useLoad } from '../useLoad';

const day = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const ASKED = { open: ['Waiting for CLP', s.pillAmber], corrected: ['Corrected', s.pillGreen], declined: ['Result Stands', s.pillAmber] } as const;

/**
 * CLP Verified Results (the design's athlete and guardian page): what CLP measured at its own events. Results can't be
 * edited after CLP review; spot a mistake and ask CLP Admin for a correction (reply within 5 business days).
 */
export default function VerifiedResults({ athleteId, first }: { athleteId: string; first: string }) {
  const load = useCallback(() => fetchMyResults(athleteId), [athleteId]);
  const { data, error, reload } = useLoad(load);
  const [asking, setAsking] = useState(false);
  const [seq, setSeq] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (error) return <div className={s.error}>{error}</div>;
  if (!data) return <Skeleton rows={1} />;
  const p = data.panel;
  const rows = p ? [...p.anth, ...p.perf] : [];
  const send = async () => {
    setMsg(null);
    try {
      await askCorrection(athleteId, Number(seq), note);
      setMsg({ ok: true, text: 'Sent to CLP · reply within 5 business days' });
      setAsking(false);
      setNote('');
      reload();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message || 'That didn’t go through. Try again.' });
    }
  };
  return (
    <section className={s.card}>
      <div className={s.row}>
        <strong className={`${s.cardTitle} ${s.spacer}`}>{`${first}’s CLP Verified Results`}</strong>
        {rows.length > 0 && (
          <button type="button" className={`${s.secondary} ${s.sm}`} onClick={() => setAsking(!asking)}>
            Request Correction
          </button>
        )}
      </div>
      <p className={s.small}>Measured and timed by CLP at its own events. Date of birth is checked against an ID, and results can’t be edited after CLP review. Spot a mistake? Ask for a correction.</p>
      {msg && <div className={msg.ok ? s.small : s.error}>{msg.text}</div>}
      {!rows.length && <p className={s.muted}>No CLP event yet. Register for a CLP combine, draft day, ID camp or showcase below. CLP will verify the date of birth, height, weight and test results.</p>}
      {rows.map((r) => (
        <div key={r.seq} className={s.row}>
          <span className={s.spacer}>
            <strong>{r.name}</strong> {r.value}
            <br />
            <span className={s.small}>{`${r.dev} · ${r.event} · ${day(r.date)}${r.corrected ? ' · corrected by CLP' : ''}`}</span>
          </span>
          {r.trust.startsWith('Hand') && <span className={`${s.pill} ${s.pillAmber}`}>Lower Trust</span>}
        </div>
      ))}
      {p?.dob && <p className={s.small}>{`DOB verified · ${p.dob.method} · ${day(p.dob.checked)} · ${p.dob.verifier}. Every retest adds a point, so progress can be verified later.`}</p>}
      {asking && (
        <div className={s.list}>
          <label className={s.field}>
            Which Result
            <select className={s.input} value={seq} onChange={(e) => setSeq(e.target.value)}>
              <option value="">Choose a result</option>
              {rows.map((r) => (
                <option key={r.seq} value={r.seq}>{`${r.name} · ${r.value}`}</option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            What’s Wrong
            <textarea className={s.input} rows={3} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <p className={s.small}>Only CLP Admin can correct a verified result, with a written reason. The original stays on file. Partner ratings aren’t CLP’s to change.</p>
          <div className={s.row}>
            <button type="button" className={`${s.primary} ${s.sm}`} disabled={!seq || !note.trim()} onClick={() => void send()}>
              Send to CLP
            </button>
          </div>
        </div>
      )}
      {data.requests.map((r) => (
        <div key={r.id} className={s.row}>
          <span className={s.spacer}>
            <span className={s.small}>{`You asked about ${r.testName} ${r.value} · ${day(r.createdAt)}`}</span>
            {r.answer && (
              <>
                <br />
                <span className={s.small}>{`CLP: ${r.answer.note}`}</span>
              </>
            )}
          </span>
          <span className={`${s.pill} ${ASKED[r.status][1]}`}>{ASKED[r.status][0]}</span>
        </div>
      ))}
    </section>
  );
}
