'use client';

import { useState, type FormEvent } from 'react';
import { COMPETENCIES, longDay, signEvaluation, type InternEval, type Internship } from '@/content/internship';
import g from '../../pages/GuestMessages.module.css';
import s from './internship.module.css';

type Props = { id: string; t: string; e: InternEval; onClose: () => void; onDone: (i: Internship) => void };

/**
 * The evaluation the supervisor signed, read-only (ratings are locked once they sign), and the intern's signature: type
 * your full name. Once both sign, the team sends it to the school.
 */
export default function EvalSignDialog({ id, t, e, onClose, onDone }: Props) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toSign = !e.intern;
  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (name.trim().split(/\s+/).length < 2) return setError('Type your full name to sign.');
    setBusy(true);
    setError('');
    try {
      onDone(await signEvaluation(id, t, e.kind, name.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign. Try again.');
      setBusy(false);
    }
  };
  return (
    <div className={g.overlay} onMouseDown={(x) => x.target === x.currentTarget && !busy && onClose()}>
      <form className={`${g.dialog} ${s.tall}`} role="dialog" aria-modal="true" aria-label={`${e.label} evaluation`} onSubmit={submit}>
        <strong className={g.dialogTitle}>{`${e.label} Evaluation`}</strong>
        <p className={s.muted}>{`Signed by ${e.supervisor?.name ?? 'your supervisor'} on ${longDay(e.supervisor?.on ?? '')}. Ratings are 1 well below, 3 meets expectations, 5 outstanding.`}</p>
        <ol className={s.comps}>
          {COMPETENCIES.map((c, k) => (
            <li key={c}>
              <span>
                <b>{c}</b>
                {e.evidence[k] && <span className={s.muted}>{e.evidence[k]}</span>}
              </span>
              <b className={s.score}>{e.ratings[k] ?? '—'}</b>
            </li>
          ))}
        </ol>
        <dl className={s.kv}>
          <dt>Strengths</dt>
          <dd>{e.strengths || '—'}</dd>
          <dt>Growth Areas</dt>
          <dd>{e.growth || '—'}</dd>
          <dt>Recommendation</dt>
          <dd>{e.recommendation || '—'}</dd>
        </dl>
        {toSign ? (
          <>
            <input className={s.input} aria-label="Your full name" placeholder="Type your full name to sign" value={name} onChange={(x) => (setName(x.target.value), setError(''))} maxLength={120} />
            <p className={s.muted}>Signing says you read it. Talk to your supervisor first if something looks wrong.</p>
          </>
        ) : (
          <p className={s.muted}>{`You signed on ${longDay(e.intern?.on ?? '')}.`}</p>
        )}
        {error && <p className={g.error}>{error}</p>}
        <div className={g.dialogActions}>
          <button type="button" className={g.secondary} onClick={onClose} disabled={busy}>
            {toSign ? 'Cancel' : 'Close'}
          </button>
          {toSign && (
            <button type="submit" className={g.primary} disabled={busy}>
              {busy ? 'Signing…' : 'Sign Evaluation'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
