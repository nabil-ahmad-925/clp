'use client';

import { useState } from 'react';
import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import { bx, px } from '../cx';

/** A line of text (the design's 'text'): kept as it's typed, capped at the option's length. */
const PH: Record<string, string> = { backText: 'e.g. TIGERS', neckTxt: 'e.g. EST. 2009' };

export default function TextOpt({ c, o }: { c: BCtx; o: Opt }) {
  const [v, setV] = useState(String(c.st.sel[o.id] ?? ''));
  const p = o.vals[0]?.p ?? 0;
  const max = o.max || 12;
  return (
    <div className={bx('og')}>
      <label htmlFor={`bdt-${o.id}`}>
        {o.n}
        <small>
          {c.partner ? `${px(p)} · ` : ''}up to {max} characters
        </small>
      </label>
      <input
        className={bx('tx')}
        id={`bdt-${o.id}`}
        maxLength={max}
        value={v}
        placeholder={PH[o.id] ?? 'e.g. Ana'}
        autoComplete="off"
        onChange={(e) => {
          setV(e.target.value);
          c.st.set(o.id, e.target.value.slice(0, max));
        }}
      />
      {o.id === 'neckTxt' && <p className={bx('hint')}>Small print inside the back collar.</p>}
    </div>
  );
}
