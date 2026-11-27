'use client';

import { useState } from 'react';
import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import KitUpload from './KitUpload';
import { kpx, kx } from './kx';

/** A sponsor (the design's kitSponsor, kSpM): none, words in the best-contrast color, or their logo. */
const MODES: [string, string][] = [
  ['none', 'None'],
  ['text', 'Text'],
  ['up', 'Logo'],
];

export default function KitSponsor({ c, o }: { c: BCtx; o: Opt }) {
  const k = o.id;
  const s = c.st.sel;
  const m = String(s[`${k}m`] || 'none');
  const front = k === 'spF';
  const max = o.max || 12;
  const [v, setV] = useState(String(s[k] ?? ''));
  return (
    <div className={kx('og')}>
      <div className={kx('lb')}>
        {o.n}
        <small>
          {kpx(o.vals[0]?.p ?? 0, c.partner)} · {front ? 'center chest' : 'left sleeve'}
        </small>
      </div>
      <div className={kx('seg2')} style={{ gridTemplateColumns: 'repeat(3,1fr)', marginTop: 0 }} role="radiogroup" aria-label={o.n}>
        {MODES.map(([x, n]) => (
          <button key={x} type="button" role="radio" aria-checked={m === x} className={kx(m === x && 'on')} onClick={() => c.st.set(`${k}m`, x)}>
            {n}
          </button>
        ))}
      </div>
      {m === 'text' && (
        <>
          <input
            className={kx('tx')}
            style={{ marginTop: 10 }}
            id={`kt-${k}`}
            maxLength={max}
            value={v}
            placeholder={front ? 'e.g. ACME BANK' : 'e.g. ACME'}
            aria-label={`${o.n} text`}
            autoComplete="off"
            onChange={(e) => {
              setV(e.target.value);
              c.st.set(k, e.target.value.slice(0, max));
            }}
          />
          <p className={kx('hint')}>Up to {max} characters, printed in the best-contrast color for your jersey.</p>
        </>
      )}
      {m === 'up' && <KitUpload c={c} field={`${k}up`} title="Upload the Sponsor Logo" where={front ? 'On the chest' : 'On the sleeve'} size={front ? 'about 10 in wide' : 'about 3 in wide'} />}
    </div>
  );
}
