'use client';

import c from './jobs.module.css';

type Props = {
  minor: boolean;
  guardianName: string;
  guardianEmail: string;
  onMinor: (on: boolean) => void;
  set: (key: 'guardianName' | 'guardianEmail') => (e: { target: { value: string } }) => void;
};

/**
 * Under 18 on an application (the design's guardian thread): their guardian's name and e-mail, so the guardian is on
 * the conversation with the partner and copied on everything.
 */
export default function ApplyMinor({ minor, guardianName, guardianEmail, onMinor, set }: Props) {
  return (
    <>
      <label className={c.applyCheck}>
        <input type="checkbox" checked={minor} onChange={(e) => onMinor(e.target.checked)} />
        <span>I’m under 18. My parent or guardian is copied on this conversation.</span>
      </label>
      {minor && (
        <div className={c.applyContact}>
          <label className={c.applyField}>
            Guardian’s name
            <input type="text" autoComplete="off" maxLength={80} value={guardianName} onChange={set('guardianName')} />
          </label>
          <label className={c.applyField}>
            Guardian’s e-mail
            <input type="email" autoComplete="off" maxLength={200} value={guardianEmail} onChange={set('guardianEmail')} />
          </label>
        </div>
      )}
    </>
  );
}
