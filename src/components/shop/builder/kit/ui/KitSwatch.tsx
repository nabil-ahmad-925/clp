'use client';

import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import { colsOf } from '../kitSvg';
import { kAuto, kCN, kCR } from '../colors';
import { kx } from './kx';

/** The kit's color swatches (the design's kitSwatch): Match, Auto and No outline as words; the number color warns on low contrast. */
const WORDS = ['match', 'auto', 'none'];

function NumNote({ c }: { c: BCtx }) {
  const s = c.st.sel;
  const bg = colsOf(s).Primary;
  const col = s.numCol === 'auto' ? kAuto(bg) : String(s.numCol);
  const r = kCR(bg, col);
  if (r >= 3 || (s.numOut && s.numOut !== 'none')) return null;
  return (
    <div className={kx('rule r')}>
      Low contrast: {kCN(col)} numbers on a {kCN(bg).toLowerCase()} jersey are hard to read from the stands ({r.toFixed(1)}:1). Pick another color or add an outline.
    </div>
  );
}

export default function KitSwatch({ c, o }: { c: BCtx; o: Opt }) {
  const v0 = String(c.st.sel[o.id] ?? '');
  const lab = o.vals.find((v) => v.v === v0);
  return (
    <div className={kx('og')}>
      <div className={kx('lb')}>
        {o.n}
        <small>{lab ? lab.n : kCN(v0)}</small>
      </div>
      <div className={kx('bsw')} role="radiogroup" aria-label={o.n}>
        {o.vals.map((v) => {
          const on = v0.toLowerCase() === v.v.toLowerCase();
          return WORDS.includes(v.v) ? (
            <button key={v.v} type="button" className={kx('mt', on && 'on')} role="radio" aria-checked={on} onClick={() => c.st.set(o.id, v.v)}>
              {v.n}
            </button>
          ) : (
            <button key={v.v} type="button" className={kx(on && 'on')} role="radio" aria-checked={on} style={{ background: v.v }} aria-label={v.n} title={v.n} onClick={() => c.st.set(o.id, v.v)} />
          );
        })}
      </div>
      {o.id === 'numCol' && <NumNote c={c} />}
    </div>
  );
}
