'use client';

import { useEffect, useRef, useState } from 'react';
import f from './find.module.css';

/**
 * Don't Find Me in Face Searches (the design's dialog): what turning face matching off means, then confirming it's
 * you. The design confirms with a code texted to the phone on the CLP account; texting isn't set up yet, so Text Me
 * the Code says so and nothing is saved.
 */
export default function DontFindMe({ onClose }: { onClose: () => void }) {
  const [asked, setAsked] = useState(false);
  const keep = useRef<HTMLButtonElement>(null);

  // Escape closes it; the safe choice has the focus first.
  useEffect(() => {
    keep.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  return (
    <div className={f.mask} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={f.dialog} role="dialog" aria-modal="true" aria-labelledby="dont-find-title">
        <h2 id="dont-find-title">Don’t Find Me in Face Searches</h2>
        <p>Your face won’t be matched in any album, now or later, including other people’s searches. Jersey number search and browsing still work.</p>
        <p>We’ll text a code to the phone on your CLP account to confirm it’s you.</p>
        {asked && (
          <p className={f.status} data-tone="warn" role="status">
            Confirming by text isn’t set up yet, so nothing was saved. Face search isn’t switched on either, so nobody can find you by face meanwhile.
          </p>
        )}
        <div className={f.dialogActions}>
          <button ref={keep} type="button" className={f.secondary} onClick={onClose}>
            Keep Face Search On
          </button>
          <button type="button" className={f.primary} onClick={() => setAsked(true)} disabled={asked}>
            Text Me the Code
          </button>
        </div>
      </div>
    </div>
  );
}
