'use client';

import { useState } from 'react';
import { cx } from '../cx';
import Dialog from './Dialog';

/** Save to My designs (the design's): a name the team will recognize. Drafts keep saving on their own. */
export default function SaveName({ name, busy, save, close }: { name: string; busy: boolean; save: (n: string) => void; close: () => void }) {
  const [n, setN] = useState(name);
  const go = () => save(n.trim().slice(0, 60) || name);
  return (
    <Dialog
      title="Save to My designs"
      close={close}
      foot={
        <>
          <button type="button" className={cx('d3btn l')} onClick={close}>
            Cancel
          </button>
          <button type="button" className={cx('d3btn')} disabled={busy} onClick={go}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </>
      }
    >
      <label className={cx('d2f')}>
        Design name
        <input value={n} maxLength={60} onChange={(e) => setN(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} />
      </label>
      <p className={cx('d3sm')} style={{ marginTop: 0 }}>
        Saved designs show under Uploads & my designs. Drafts keep saving on their own.
      </p>
    </Dialog>
  );
}
