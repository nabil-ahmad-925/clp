'use client';

import { useState } from 'react';
import { addLicenseCode, codeOk } from '@/content/wsLicenses';
import { cx } from '../cx';

/**
 * An invite code for licensed art (the design's access mode "Invite code"): a partner types the code a licensor gave
 * them; the art it unlocks joins "Licensed for you" (the code is kept in this browser until they sign out).
 */
export default function LicenseCode() {
  const [v, setV] = useState('');
  const [msg, setMsg] = useState('');
  const use = () => {
    const code = v.trim().toUpperCase();
    if (!codeOk(code)) return setMsg('Codes are 4 or more letters or numbers.');
    addLicenseCode(code);
    setV('');
    setMsg(`Code ${code} added. Any art it unlocks shows above.`);
  };
  return (
    <div style={{ marginTop: 12 }}>
      <div className={cx('d2sub')}>Have an Invite Code?</div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input className={cx('d3q')} value={v} maxLength={30} placeholder="LIONS-26" aria-label="Invite code for licensed art" style={{ flex: 1, minWidth: 0, margin: 0, textTransform: 'uppercase' }} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && use()} />
        <button type="button" className={cx('d3btn')} onClick={use}>
          Use Code
        </button>
      </div>
      {msg && (
        <p className={cx('d3sm')} role="status">
          {msg}
        </p>
      )}
    </div>
  );
}
