'use client';

import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import { bx, money } from '../cx';

/**
 * Color swatches (the design's 'swatch'). The jacket's snaps say the bomber has a zip; its stripe colors only show
 * with stripes (the second only with 3).
 */
export default function Swatch({ c, o }: { c: BCtx; o: Opt }) {
  const { sel } = c.st;
  if (o.id === 'snapCol' && sel.style === 'bomber')
    return (
      <div className={bx('og')}>
        <div className={bx('lb')}>
          {o.n}
          <small>Bomber uses a zip front</small>
        </div>
      </div>
    );
  if (o.id === 'stripe2' && Number(sel.stripes) !== 3) return null;
  if (o.id === 'stripe1' && !Number(sel.stripes)) return null;
  const cur = o.vals.find((v) => v.v === sel[o.id]);
  return (
    <div className={bx('og')}>
      <div className={bx('lb')}>
        {o.n}
        <small>
          {cur?.n ?? ''}
          {cur && cur.p && c.partner ? ` · +${money(cur.p)}` : ''}
        </small>
      </div>
      <div className={bx('bsw')} role="radiogroup" aria-label={o.n}>
        {o.vals.map((v) =>
          v.v === 'match' ? (
            <button key={v.v} type="button" className={bx('mt', sel[o.id] === v.v && 'on')} role="radio" aria-checked={sel[o.id] === v.v} title={v.n} onClick={() => c.st.set(o.id, v.v)}>
              {v.n}
            </button>
          ) : (
            <button key={v.v} type="button" className={bx(sel[o.id] === v.v && 'on')} role="radio" aria-checked={sel[o.id] === v.v} style={{ background: v.v }} aria-label={v.n} title={v.n} onClick={() => c.st.set(o.id, v.v)} />
          ),
        )}
      </div>
    </div>
  );
}
