'use client';

import type { BCtx } from '../ctx';
import { summaryFor } from '../engine/model';
import { bx, money } from './cx';

/** The steps down the left (the design's bdNav): progress, each step with its one line, and the running price. */
export default function Nav({ c }: { c: BCtx }) {
  const { st } = c;
  const steps = c.T.steps;
  const i = Math.max(0, steps.findIndex((s) => s.id === st.step));
  const p = c.price;
  const kit = c.T.model === 'kit';
  return (
    <nav className={bx('bs')} aria-label="Builder steps">
      <h4>
        STEP {i + 1} OF {steps.length}
      </h4>
      <div className={bx('pg')}>
        <i style={{ width: `${Math.round(((i + 1) / steps.length) * 100)}%` }} />
      </div>
      {steps.map((s, k) => {
        const done = k !== i && st.visited.includes(s.id);
        return (
          <button key={s.id} type="button" className={bx('st', k === i && 'on', done && 'dn')} aria-current={k === i ? 'step' : undefined} onClick={() => st.go(s.id)}>
            <i>{done ? '✓' : k + 1}</i>
            <b>{s.n}</b>
            <span>{summaryFor(c.T, st.sel, s.id, st.ups, c.data.library.fonts) || (s.id === 'review' ? 'Check and send' : '')}</span>
          </button>
        );
      })}
      <div className={bx('pr')} aria-live="polite">
        {c.partner ? (
          <>
            <b>{money(p.each)}</b>
            <span>{kit ? 'per player kit · jersey, shorts and socks' : `per ${c.unit} · base ${money(p.base)} + options ${money(p.each - p.base)}`}</span>
            {kit && !p.q && <span style={{ marginTop: 4 }}>Add players to see your total</span>}
            {p.q > 0 && (
              <span style={{ marginTop: 4, color: '#111', fontWeight: 700 }}>
                {p.q} {c.unit}
                {p.q > 1 ? 's' : ''} · {money(p.grand)}
              </span>
            )}
          </>
        ) : (
          <>
            <b style={{ fontSize: 16 }}>Partner pricing</b>
            <span>Request a quote and we reply within 1 business day.</span>
          </>
        )}
      </div>
    </nav>
  );
}
