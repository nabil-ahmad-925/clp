'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { addComment, deleteComment, fetchComments, type MomentComment, type MomentPhoto } from '@/content/moments';
import p from '../people/people.module.css';
import v from './viewer.module.css';

const MAX = 500;

/** A photo's comments (read when it opens), adding one, and taking your own back. */
export default function PhotoComments({ albumId, photo, onPhoto }: { albumId: string; photo: MomentPhoto; onPhoto: (p: MomentPhoto) => void }) {
  const [list, setList] = useState<MomentComment[] | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let on = true;
    fetchComments(albumId, photo.id).then(
      (c) => on && setList(c),
      (err: Error) => on && setError(err.message),
    );
    return () => {
      on = false;
    };
  }, [albumId, photo.id]);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
    }
    setBusy(false);
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    void run(async () => {
      const r = await addComment(albumId, photo.id, text.trim());
      setList((l) => [...(l ?? []), r.comment]);
      setText('');
      onPhoto(r.photo);
    });
  };
  const remove = (c: MomentComment) =>
    run(async () => {
      onPhoto(await deleteComment(albumId, photo.id, c.id));
      setList((l) => (l ?? []).filter((x) => x.id !== c.id));
    });
  return (
    <div className={v.comments}>
      {!list && !error && <span className={p.small}>Loading comments…</span>}
      {list?.map((c) => (
        <div key={c.id} className={v.comment}>
          <b>{c.name}</b> {c.text}
          {c.mine && (
            <button type="button" className={v.textBtn} disabled={busy} onClick={() => void remove(c)}>
              Delete
            </button>
          )}
        </div>
      ))}
      <form onSubmit={add} className={v.commentForm}>
        <input className={p.input} value={text} maxLength={MAX} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" aria-label="Add a comment" />
        <button type="submit" className={`${p.primary} ${p.sm}`} disabled={busy || !text.trim()}>
          Post
        </button>
      </form>
      {error && <span className={p.error}>{error}</span>}
    </div>
  );
}
