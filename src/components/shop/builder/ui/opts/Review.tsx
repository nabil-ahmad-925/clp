'use client';

import type { BCtx } from '../../ctx';
import { summaryFor } from '../../engine/model';
import { sampleOf } from '../../engine/price';
import { ruleOf } from '../../engine/sel';
import { KitReviewTop, KitWarnings } from '../../kit/ui/KitReviewParts';
import MeasureReview from '../../measure/MeasureReview';
import { model3dOf } from '../../view3d/names';
import ViewIn3D from '../../view3d/ui/ViewIn3D';
import { bx, money } from '../cx';

/**
 * Review (the design's bdReview, kitReview): the kit's front and back, every step with Edit, the price breakdown (a
 * partner's; a guest is quoted), how long it takes, a sample first, what to fix (the minimum, and the kit's roster and
 * keeper colors), and Request a Quote (the item page's one button sends it).
 */
export default function Review({ c }: { c: BCtx }) {
  const { sel } = c.st;
  const p = c.price;
  const steps = c.T.steps.filter((s) => s.id !== 'review');
  // The builder's minimum, never under the item's own (the request is refused below it).
  const min = Math.max(ruleOf(c.T, 'minq')?.n ?? 1, c.item.min || 1);
  const u = c.unit;
  const plural = (n: number) => `${u}${n === 1 ? '' : 's'}`;
  const kit = c.T.model === 'kit';
  // Where the count is set: the sizes step, or the kit's names and numbers.
  const qStep = c.T.steps.find((s) => s.opts.some((o) => o.t === 'qty' || o.t === 'roster'));
  return (
    <>
      {kit && <KitReviewTop c={c} />}
      {model3dOf(c.T) && <ViewIn3D open={() => (c.st.setV3(true), c.st.setFull(true))} />}
      <div className={bx('rv')}>
        {steps.map((s) => (
          <div key={s.id}>
            <b>{s.n}</b>
            <span>{summaryFor(c.T, sel, s.id, c.st.ups, c.data.library.fonts)}</span>
            <button type="button" aria-label={`Edit ${s.n}`} onClick={() => c.st.go(s.id)}>
              Edit
            </button>
          </div>
        ))}
      </div>
      {c.partner ? (
        <div className={bx('brk')} aria-label="Price breakdown">
          <div>
            <span>{kit ? 'Base kit · jersey, shorts, socks' : `Base ${u}`}</span>
            <span>{money(p.base)}</span>
          </div>
          {p.L.map(([n, v], i) => (
            <div key={i}>
              <span>{n}</span>
              <span>
                {v > 0 ? '+' : '−'}
                {money(Math.abs(v))}
              </span>
            </div>
          ))}
          <div className={bx('t')}>
            <span>Each</span>
            <span>{money(p.each)}</span>
          </div>
          <div>
            <span>
              × {p.q} {plural(p.q)}
            </span>
            <span>{money(p.each * p.q)}</span>
          </div>
          {p.X.map(([n, v]) => (
            <div key={n}>
              <span>{n}</span>
              <span>+{money(v)}</span>
            </div>
          ))}
          {p.up > 0 && (
            <div>
              <span>Sizes 2XL and up</span>
              <span>+{money(p.up)}</span>
            </div>
          )}
          {p.smp > 0 && (
            <div>
              <span>Sample {u} first</span>
              <span>+{money(p.smp)}</span>
            </div>
          )}
          {p.art.map((a) => (
            <div key={a.n}>
              <span>{a.n} · one-time</span>
              <span>+{money(a.amt)}</span>
            </div>
          ))}
          <div className={bx('t')}>
            <span>Total before shipping</span>
            <span>{money(p.grand)}</span>
          </div>
        </div>
      ) : (
        <div className={bx('brk')}>
          <div>
            <span>Pricing</span>
            <span>Partner pricing</span>
          </div>
          <div className={bx('t')} style={{ fontWeight: 600 }}>
            <span style={{ fontWeight: 400, color: '#444' }}>
              Request a quote and we reply within 1 business day with pricing for {p.q || 'your'} {plural(p.q)}.
            </span>
          </div>
        </div>
      )}
      <div className={bx('ihd')}>
        <b>Made to order: 5–7 weeks after you approve the proof.</b> Your delivery date and in-hands date are on the product page, with your quote request.
      </div>
      <label className={bx('smp')} style={{ marginTop: 14 }}>
        <input type="checkbox" checked={Boolean(sel.sample)} onChange={(e) => c.st.set('sample', e.target.checked)} />
        <span>
          Order a sample first{c.partner ? ` · ${money(sampleOf(c.T.model))}` : ''}
          <small>One {u} in your design{kit ? ' and a size you pick' : ''}, ships in about 2 weeks. Approve it, then we make the rest.</small>
        </span>
      </label>
      {p.q < min && (
        <div className={bx('rule r')}>
          <span>
            Add at least {min} {kit ? `player${min === 1 ? '' : 's'}` : plural(min)} in{' '}
            {qStep ? (
              <button type="button" className={bx('lk')} onClick={() => c.st.go(qStep.id)}>
                {qStep.n}
              </button>
            ) : (
              'the roster'
            )}{' '}
            to order. You can still request a quote now with a rough count.
          </span>
        </div>
      )}
      {kit && <KitWarnings c={c} />}
      <MeasureReview c={c} />
      <div className={bx('ctas')}>
        <button type="button" className={bx('btn2 k')} onClick={c.finish}>
          Request a Quote
        </button>
      </div>
      <p className={bx('hint')}>Your design goes with the request. We reply within 1 business day and send a free proof before anything is made.</p>
    </>
  );
}
