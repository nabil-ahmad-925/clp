'use client';

import type { BCtx } from '../../ctx';
import { offReason } from '../../engine/sel';
import { jacketSvg } from '../../jacket/jacketSvg';
import type { Opt } from '../../types';
import { bx, px } from '../cx';

/** Choice cards (the design's 'cards'): name, line, price change; a value the other choices don't allow says why. */
export default function Cards({ c, o }: { c: BCtx; o: Opt }) {
  const { sel } = c.st;
  const pic = o.id === 'style' && c.T.model === 'jacket';
  const cur = o.vals.find((v) => v.v === sel[o.id]);
  return (
    <div className={bx('og')}>
      <div className={bx('lb')}>
        {o.n}
        <small>{cur?.n ?? ''}</small>
      </div>
      <div className={bx('cards', o.vals.length === 4 && 'c2', o.vals.length === 3 && pic && 'c3')} role="radiogroup" aria-label={o.n}>
        {o.vals.map((v) => {
          const off = offReason(c.T, sel, o.id, v.v);
          const on = sel[o.id] === v.v;
          return (
            <button key={v.v} type="button" className={bx('cd', on && 'on')} role="radio" aria-checked={on} disabled={Boolean(off)} aria-disabled={Boolean(off)} onClick={() => c.st.set(o.id, v.v)}>
              {pic && <span className={bx('ic')} aria-hidden dangerouslySetInnerHTML={{ __html: jacketSvg({ ...sel, style: v.v, patches: {}, backText: '' }, 'front', { ...c.draw, uid: `${c.draw.uid}s${v.v}` }) }} />}
              <b>{v.n}</b>
              {v.d && <span>{v.d}</span>}
              {off ? <span className={bx('why')}>{off}</span> : c.partner ? <em className={bx(v.p > 0 && 'up')}>{px(v.p)}</em> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
