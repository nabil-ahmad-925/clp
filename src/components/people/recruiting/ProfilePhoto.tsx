'use client';
/* eslint-disable @next/next/no-img-element -- the athlete's own photo, a 60-second signed link from CLP's private bucket. */

import { useCallback, useState } from 'react';
import { type AthleteProfile, fetchPhoto, removePhoto, setPhotoShown, uploadPhoto } from '@/content/myAthletes';
import s from '../people.module.css';
import { useLoad } from '../useLoad';

/**
 * Photos (image rules): an adult may add a photo and choose whether partners see it (off by default); under-18s never
 * have one on CLP. Partners view it only, never download it, and can report it to CLP Trust & Safety.
 */
export default function ProfilePhoto({ p, onSaved }: { p: AthleteProfile; onSaved: (p: AthleteProfile) => void }) {
  const load = useCallback(() => (p.photo ? fetchPhoto(p) : Promise.resolve({ photo: null })), [p]);
  const { data, reload } = useLoad(load);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (p.age < 18) {
    return (
      <div className={s.row}>
        <span className={`${s.pill}`}>Off</span>
        <span className={s.spacer}>
          <strong>No photos</strong>
          <br />
          <span className={s.small}>CLP never shows photos of under-18s.</span>
        </span>
      </div>
    );
  }
  const run = async (fn: () => Promise<{ profile: AthleteProfile }>) => {
    setBusy(true);
    setError('');
    try {
      onSaved((await fn()).profile);
      reload();
    } catch (err) {
      setError((err as Error).message || 'That didn’t go through. Try again.');
    } finally {
      setBusy(false);
    }
  };
  const shown = p.photo?.shown === true;
  return (
    <div className={s.list}>
      <div className={s.row}>
        {data?.photo?.url && <img className={s.avatar} src={data.photo.url} alt="Your photo" draggable={false} />}
        <span className={s.spacer}>
          <strong>Show my photo to partners</strong>
          <br />
          <span className={s.small}>{p.photo ? 'Partners in Find Athletes can view and enlarge it, never download it. Off: they see your initials.' : 'Add a photo first. Partners see your initials until you do.'}</span>
        </span>
        <button type="button" role="switch" aria-checked={shown} aria-label="Show my photo to partners" className={`${s.toggle} ${shown ? s.toggleOn : ''}`} disabled={busy || !p.photo} onClick={() => run(() => setPhotoShown(p, !shown))} />
      </div>
      <div className={s.row}>
        <label className={`${s.secondary} ${s.sm}`}>
          {busy ? 'Saving…' : p.photo ? 'Change Photo' : 'Add Photo'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && void run(() => uploadPhoto(p, e.target.files![0]))} />
        </label>
        {p.photo && (
          <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => run(() => removePhoto(p))}>
            Remove Photo
          </button>
        )}
      </div>
      {error && <div className={s.error}>{error}</div>}
    </div>
  );
}
