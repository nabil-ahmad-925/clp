'use client';

import { useRef, useState } from 'react';
import DontFindMe from './DontFindMe';
import f from './find.module.css';

type Status = { tone: 'warn' | 'info'; text: string } | null;

/**
 * Find Me With a Selfie (the design's card on an album page): consent first (each time, with the IL/TX/WA wording), then
 * Take a Selfie or Upload a Photo, and Don't Find Me. Face matching isn't connected yet, so a picked photo is never sent
 * anywhere: it's dropped and the page says to search by number or browse.
 */
export default function SelfieCard({ family }: { family: boolean }) {
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [optOut, setOptOut] = useState(false);
  const camera = useRef<HTMLInputElement>(null);
  const upload = useRef<HTMLInputElement>(null);

  const open = (input: HTMLInputElement | null) => {
    if (!consent) return setStatus({ tone: 'warn', text: 'Tick the box first, or use another way to search.' });
    setStatus(null);
    input?.click();
  };
  const picked = (input: HTMLInputElement) => {
    // Never kept: the file is let go at once (no upload, no copy in the page).
    input.value = '';
    setStatus({ tone: 'info', text: 'Selfie search isn’t switched on yet. Your photo wasn’t sent or saved. Search by jersey number or browse the photos for now.' });
  };

  return (
    <div className={f.card}>
      <div className={f.text}>
        <h2 className={f.title}>Find Yourself With a Selfie</h2>
        <p className={f.note}>
          {family ? 'Guardians only: for your own child, and only photos your family can already see.' : 'We compare your selfie once, then delete it. Face data is never stored or shared.'}
        </p>
        <label className={f.consent}>
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              setStatus(null);
            }}
          />
          <span>I agree to a one-time face comparison for this album. Illinois, Texas and Washington residents: this is your written consent under your state’s biometric privacy law.</span>
        </label>
        <button type="button" className={f.link} onClick={() => setOptOut(true)}>
          Don’t Find Me in Face Searches
        </button>
      </div>
      <div className={f.actions}>
        <button type="button" className={f.primary} onClick={() => open(camera.current)}>
          Take a Selfie
        </button>
        <button type="button" className={f.secondary} onClick={() => open(upload.current)}>
          Upload a Photo
        </button>
        <input ref={camera} className={f.hidden} type="file" accept="image/*" capture="user" tabIndex={-1} aria-hidden onChange={(e) => picked(e.currentTarget)} />
        <input ref={upload} className={f.hidden} type="file" accept="image/*" tabIndex={-1} aria-hidden onChange={(e) => picked(e.currentTarget)} />
      </div>
      {status && (
        <p className={f.status} data-tone={status.tone === 'warn' ? 'warn' : undefined} role="status">
          {status.text}
        </p>
      )}
      {optOut && <DontFindMe onClose={() => setOptOut(false)} />}
    </div>
  );
}
