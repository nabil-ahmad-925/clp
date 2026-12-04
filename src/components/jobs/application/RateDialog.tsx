'use client';

import { useState, type FormEvent } from 'react';
import { RATE_QUESTIONS, rateInterview, type InterviewFeedback } from '@/content/jobApplication';
import g from '../../pages/GuestMessages.module.css';
import s from './application.module.css';

type Props = { id: string; t: string; item: InterviewFeedback; onClose: () => void; onDone: () => void };

/**
 * Rate Interview (the design's two-way feedback): 1 to 5 on each question and a comment, private. The team sees it only
 * after they give theirs, or 14 days after the interview.
 */
export default function RateDialog({ id, t, item, onClose, onDone }: Props) {
  const [ratings, setRatings] = useState<number[]>(RATE_QUESTIONS.map(() => 0));
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (ratings.some((r) => !r)) return setError('Rate each question, please.');
    setBusy(true);
    setError('');
    try {
      await rateInterview(id, t, item.id, ratings, text.trim());
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your feedback. Try again.');
      setBusy(false);
    }
  };
  return (
    <div className={g.overlay} onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form className={g.dialog} role="dialog" aria-modal="true" aria-label={`Rate your interview with ${item.withName}`} onSubmit={submit}>
        <strong className={g.dialogTitle}>Rate Your Interview</strong>
        <p className={g.muted}>Private. {item.withName} sees it only after they give their feedback, or 14 days after the interview.</p>
        {RATE_QUESTIONS.map((q, i) => (
          <div key={q} className={s.rateRow} role="radiogroup" aria-label={q}>
            <span>{q}</span>
            <span className={s.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={ratings[i] === n} aria-label={`${n} of 5`} className={ratings[i] >= n ? s.starOn : ''} onClick={() => setRatings((rs) => rs.map((r, k) => (k === i ? n : r)))}>
                  ★
                </button>
              ))}
            </span>
          </div>
        ))}
        <textarea aria-label="A comment (optional)" rows={3} maxLength={1000} placeholder="A comment (optional)" value={text} onChange={(e) => setText(e.target.value)} />
        {error && <p className={g.error}>{error}</p>}
        <div className={g.dialogActions}>
          <button type="button" className={g.secondary} onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className={g.primary} disabled={busy}>
            {busy ? 'Sending…' : 'Send Feedback'}
          </button>
        </div>
      </form>
    </div>
  );
}
