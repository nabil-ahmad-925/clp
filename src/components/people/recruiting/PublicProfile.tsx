'use client';

import { useState } from 'react';
import { setPublic, type AthleteProfile } from '@/content/myAthletes';
import s from '../people.module.css';

/**
 * An adult's own choice to show their profile on CLP's public Athletes page (name, sport and position, level, town;
 * never a photo, birth date, school or contact). Off by default; it needs Open to Trials on. Never for under-18s.
 */
export default function PublicProfile({ p, onSaved }: { p: AthleteProfile; onSaved: (p: AthleteProfile) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (p.age < 18) return null;
  const flip = async () => {
    setBusy(true);
    setError('');
    try {
      onSaved((await setPublic(p, !p.publicProfile)).profile);
    } catch (err) {
      setError((err as Error).message || 'That didn’t go through. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className={s.row}>
        <span className={s.spacer}>
          <strong>Show my profile on CLP’s Athletes page</strong>
          <br />
          <span className={s.small}>Anyone can see your name, sport and position, level and town while Open to Trials is on. Never your photo, birth date, school or contact. Off by default.</span>
        </span>
        <button type="button" role="switch" aria-checked={p.publicProfile} aria-label="Show my profile on CLP’s Athletes page" className={`${s.toggle} ${p.publicProfile ? s.toggleOn : ''}`} disabled={busy} onClick={() => void flip()} />
      </div>
      {error && <div className={s.error}>{error}</div>}
    </>
  );
}
