'use client';

import { useState } from 'react';
import { answerFeature, type MomentPhoto } from '@/content/moments';
import p from '../people/people.module.css';
import d from './downloads.module.css';
import s from './moments.module.css';

/**
 * The host's ask to feature a photo the member added (the design's Feature a Moment): Allow or No Thanks, and a yes
 * taken back any time. A child in it needs their parent or guardian's yes, so Allow asks for that first.
 */
export default function PhotoFeature({ albumId, photo, onPhoto }: { albumId: string; photo: MomentPhoto; onPhoto: (p: MomentPhoto) => void }) {
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!photo.addedByMe || (photo.feature !== 'asked' && photo.feature !== 'allowed')) return null;
  const host = photo.featureBy || 'The host';
  const answer = async (a: 'allow' | 'decline' | 'withdraw') => {
    setBusy(true);
    setError('');
    try {
      onPhoto(await answerFeature(albumId, photo.id, a));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
    }
    setBusy(false);
  };
  if (photo.feature === 'allowed')
    return (
      <div className={d.yours}>
        <span>
          <b>{host}</b> may feature this photo on their page or social, credited to you.
        </span>
        <button type="button" className={`${p.secondary} ${p.sm}`} disabled={busy} onClick={() => void answer('withdraw')}>
          Take It Back
        </button>
        {error && <span className={p.error}>{error}</span>}
      </div>
    );
  return (
    <div className={d.yours}>
      <span>
        <b>{host}</b> asks to feature this photo on their page or social, credited to you. It’s free, and you can take it back any time.
      </span>
      <label className={s.check}>
        <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
        If a child is in it, I’m their parent or guardian, or they’re happy with it.
      </label>
      <div className={p.row}>
        <button type="button" className={`${p.secondary} ${p.sm}`} disabled={busy} onClick={() => void answer('decline')}>
          No Thanks
        </button>
        <button type="button" className={`${p.primary} ${p.sm}`} disabled={busy || !ok} onClick={() => void answer('allow')}>
          Allow
        </button>
      </div>
      {error && <span className={p.error}>{error}</span>}
    </div>
  );
}
