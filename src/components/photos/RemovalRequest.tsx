'use client';

import Link from 'next/link';
import { useState } from 'react';
import { REMOVAL_REASONS, REMOVAL_RELATIONS, askRemoval } from '@/content/removalRequests';
import { useSiteUser } from '../account/useSiteUser';
import r from './removal.module.css';

/**
 * Request Removal (the design's removal requests): under a public album's photo, someone signed in asks CLP to take
 * it down, about themselves or their child. Signed out, it asks them to sign in and comes back to the photo.
 */
export default function RemovalRequest({ albumId, photoId }: { albumId: string; photoId: string }) {
  const user = useSiteUser();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [relation, setRelation] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  if (sent) return <p className={r.done} role="status">Sent to CLP. The photo stays up while CLP looks at it.</p>;
  if (!open)
    return (
      <button type="button" className={r.link} onClick={() => setOpen(true)}>
        In this photo and want it taken down? Request Removal
      </button>
    );
  if (!user) {
    const here = typeof window === 'undefined' ? '/photos/' : `${window.location.pathname}${window.location.search}`;
    return (
      <p className={r.box}>
        Sign in to ask CLP to take a photo down.{' '}
        <Link href={`/sign-in/?next=${encodeURIComponent(here)}`} className={r.signIn}>
          Sign In
        </Link>
      </p>
    );
  }
  const send = async () => {
    setBusy(true);
    setError('');
    try {
      await askRemoval(albumId, { photoId, reason, relation, note: note.trim() });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
      setBusy(false);
    }
  };
  return (
    <div className={r.box}>
      <strong>Who is it about?</strong>
      {REMOVAL_RELATIONS.map((x) => (
        <label key={x.id} className={r.choice}>
          <input type="radio" name="relation" checked={relation === x.id} onChange={() => setRelation(x.id)} />
          {x.label}
        </label>
      ))}
      <strong>Why should it come down?</strong>
      {REMOVAL_REASONS.map((x) => (
        <label key={x.id} className={r.choice}>
          <input type="radio" name="reason" checked={reason === x.id} onChange={() => setReason(x.id)} />
          {x.label}
        </label>
      ))}
      <label className={r.note}>
        <span>Anything CLP should know (optional)</span>
        <textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Where in the photo, for example" />
      </label>
      {error && (
        <p className={r.error} role="alert">
          {error}
        </p>
      )}
      <div className={r.row}>
        <button type="button" className={r.cancel} disabled={busy} onClick={() => setOpen(false)}>
          Cancel
        </button>
        <button type="button" className={r.send} disabled={busy || !reason || !relation} onClick={() => void send()}>
          {busy ? 'Sending…' : 'Send to CLP'}
        </button>
      </div>
    </div>
  );
}
