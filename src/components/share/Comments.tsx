'use client';

import { useState } from 'react';
import type { SharedDesign } from '@/content/wsShare';
import s from './share.module.css';

/** A shared design's comments (Allow comments in Share this design): the thread, and a box for those who may comment. */
const when = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function Comments({ d, comment }: { d: SharedDesign; comment: (text: string) => Promise<void> }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async () => {
    const t = text.trim();
    if (!t) return setError('Write your comment first.');
    setBusy(true);
    setError('');
    try {
      await comment(t);
      setText('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not post it. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className={s.comments} aria-label="Comments">
      <h2>Comments</h2>
      {d.comments.length === 0 && <p className={s.sub}>No comments yet. Say what you think of the placement and colors.</p>}
      <ul>
        {d.comments.map((c) => (
          <li key={c.id}>
            <b>{c.name}</b>
            <small>{when(c.at)}</small>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>
      {d.canComment && (
        <div className={s.form}>
          <textarea rows={3} maxLength={1000} value={text} placeholder="Add a comment" aria-label="Your comment" onChange={(e) => setText(e.target.value)} />
          {error && <p className={s.err}>{error}</p>}
          <button type="button" className={s.dark} disabled={busy} onClick={() => void send()}>
            {busy ? 'Posting…' : 'Post Comment'}
          </button>
        </div>
      )}
    </section>
  );
}
