'use client';

import { useState, type FormEvent } from 'react';
import { COMPETENCIES, SCALE, sendSelfEvaluation, type Internship } from '@/content/internship';
import g from '../../pages/GuestMessages.module.css';
import s from './internship.module.css';

type Props = { id: string; t: string; onClose: () => void; onDone: (i: Internship) => void };

/** The intern rates themselves 1 to 5 on the same 8 competencies, with strengths, growth areas and a reflection. */
export default function SelfEvalDialog({ id, t, onClose, onDone }: Props) {
  const [ratings, setRatings] = useState<number[]>(COMPETENCIES.map(() => 0));
  const [strengths, setStrengths] = useState('');
  const [growth, setGrowth] = useState('');
  const [reflection, setReflection] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const unrated = ratings.findIndex((r) => !r);
    if (unrated >= 0) return setError(`Rate ${COMPETENCIES[unrated]} first.`);
    if (!strengths.trim() || !growth.trim()) return setError('Add your strengths and growth areas.');
    if (name.trim().split(/\s+/).length < 2) return setError('Type your full name to sign.');
    setBusy(true);
    setError('');
    try {
      onDone(await sendSelfEvaluation(id, t, { ratings, strengths: strengths.trim(), growth: growth.trim(), reflection: reflection.trim(), name: name.trim() }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send. Try again.');
      setBusy(false);
    }
  };
  return (
    <div className={g.overlay} onMouseDown={(x) => x.target === x.currentTarget && !busy && onClose()}>
      <form className={`${g.dialog} ${s.tall}`} role="dialog" aria-modal="true" aria-label="Self-evaluation" onSubmit={submit}>
        <strong className={g.dialogTitle}>Rate Yourself</strong>
        <p className={s.muted}>The same 8 competencies your supervisor uses. 1 well below, 3 meets expectations, 5 outstanding. Your supervisor sees it once you send it.</p>
        <ol className={s.comps}>
          {COMPETENCIES.map((c, k) => (
            <li key={c}>
              <b>{c}</b>
              <span className={s.seg} role="radiogroup" aria-label={`${c} rating`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={ratings[k] === n} title={SCALE[n - 1]} className={ratings[k] === n ? s.on : ''} onClick={() => (setRatings((rs) => rs.map((r, j) => (j === k ? n : r))), setError(''))}>
                    {n}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ol>
        <textarea aria-label="Your strengths" rows={2} maxLength={800} placeholder="Your strengths" value={strengths} onChange={(e) => setStrengths(e.target.value)} />
        <textarea aria-label="Your growth areas" rows={2} maxLength={800} placeholder="What you want to work on next" value={growth} onChange={(e) => setGrowth(e.target.value)} />
        <textarea aria-label="Reflection (optional)" rows={3} maxLength={1500} placeholder="What you learned (optional)" value={reflection} onChange={(e) => setReflection(e.target.value)} />
        <input className={s.input} aria-label="Your full name" placeholder="Type your full name to sign" value={name} onChange={(e) => (setName(e.target.value), setError(''))} maxLength={120} />
        {error && <p className={g.error}>{error}</p>}
        <div className={g.dialogActions}>
          <button type="button" className={g.secondary} onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className={g.primary} disabled={busy}>
            {busy ? 'Sending…' : 'Send Self-Evaluation'}
          </button>
        </div>
      </form>
    </div>
  );
}
