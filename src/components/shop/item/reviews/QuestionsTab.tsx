import { useState, type FormEvent } from 'react';
import type { Question } from '@/content/wsReviews';
import type { useQuestions } from './useReviews';
import { ListLoading } from './ReviewsTab';
import r from './reviews.module.css';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** One question and its answer (schema.org Question markup), or "waiting" for the asker's own. */
function QA({ q, own }: { q: Question; own?: boolean }) {
  return (
    <div className={r.q} itemProp="mainEntity" itemScope={!own} itemType={own ? undefined : 'https://schema.org/Question'}>
      <div className={r.qq}>
        <i aria-hidden>Q</i>
        <div>
          <b itemProp={own ? undefined : 'name'}>{q.question}</b>
          <span className={r.sm}>
            {own ? 'You asked' : `Asked by ${q.asker || 'a shopper'}`} · {day(q.date)}
          </span>
        </div>
      </div>
      {q.answer ? (
        <div className={r.aa} itemProp="acceptedAnswer" itemScope itemType="https://schema.org/Answer">
          <i aria-hidden>A</i>
          <div>
            <p itemProp="text">{q.answer.text}</p>
            <span className={r.sm}>
              <span className={r.by}>{q.answer.by}</span> · {day(q.answer.at)}
            </span>
          </div>
        </div>
      ) : (
        <div className={r.aa}>
          <i aria-hidden>A</i>
          <div>
            <p className={r.waiting}>Waiting for an answer. CLP replies within 1 business day, and the answer shows here for everyone.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/** Questions & answers (the design's tab): anyone asks, CLP answers within 1 business day, answers show for everyone. */
export default function QuestionsTab({ qa }: { qa: ReturnType<typeof useQuestions> }) {
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 5) return setError('Type your question first.');
    setSending(true);
    setError('');
    try {
      await qa.ask(text.trim(), name.trim());
      setText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your question didn’t go. Try again.');
    } finally {
      setSending(false);
    }
  };
  return (
    <>
      <form className={r.ask} onSubmit={submit}>
        <label>
          Ask about this item
          <input value={text} maxLength={300} onChange={(e) => (setText(e.target.value), setError(''))} placeholder="e.g. Can we get youth and adult sizes in one order?" aria-label="Your question" />
        </label>
        <label>
          Your name
          <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
        </label>
        <button type="submit" disabled={sending}>
          {sending ? 'Asking…' : 'Ask'}
        </button>
        {error ? (
          <p className={r.formError} role="alert">
            {error}
          </p>
        ) : (
          <p>Anyone can ask. CLP answers within 1 business day and answers show here for everyone.</p>
        )}
      </form>
      {!qa.data && !qa.failed ? (
        <ListLoading />
      ) : (
        <div itemScope itemType="https://schema.org/FAQPage">
          {qa.data?.mine.map((q) => <QA key={q.id} q={q} own />)}
          {qa.data?.items.map((q) => <QA key={q.id} q={q} />)}
          {qa.data && !qa.data.items.length && !qa.data.mine.length && <div className={r.none}>No questions yet. Ask the first one above.</div>}
        </div>
      )}
      {qa.failed && (
        <div className={r.error} role="alert">
          We couldn’t load the questions.{' '}
          <button type="button" className={r.link} onClick={qa.reload}>
            Try Again
          </button>
        </div>
      )}
      {qa.data?.next && (
        <div className={r.more}>
          <button type="button" onClick={qa.more} disabled={qa.busy}>
            {qa.busy ? 'Loading…' : 'Show More Questions'}
          </button>
        </div>
      )}
    </>
  );
}
