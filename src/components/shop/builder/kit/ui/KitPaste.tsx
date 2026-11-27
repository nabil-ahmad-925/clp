'use client';

import { useState } from 'react';
import { kx } from './kx';

/** Paste a list (the design's kRosPaste, kRosParse): one player per line, a header row is fine. */
export default function KitPaste({ add, cancel }: { add: (text: string) => void; cancel: () => void }) {
  const [t, setT] = useState('');
  return (
    <div className={kx('kpaste')}>
      <label htmlFor="kRosT">One player per line: name, number, size. A header row is fine.</label>
      <textarea id="kRosT" rows={5} value={t} autoFocus placeholder={'Name, Number, Size\nAna Ruiz, 10, YM\nSam Lee, 7, L'} onChange={(e) => setT(e.target.value)} />
      <div className={kx('kra')}>
        <button type="button" className={kx('btn2 k')} onClick={() => add(t)}>
          Add These Players
        </button>
        <button type="button" className={kx('btn2')} onClick={cancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
