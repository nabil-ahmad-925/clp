'use client';

import type { BCtx } from '../ctx';
import { bx } from '../ui/cx';
import { useMeasureTeam } from './useMeasureTeam';

/**
 * Review's made-to-measure line (the design's bdReview gate): how many are measured, read fresh from the team (people
 * fill their links while the builder is closed), and the way back to the Sizes step. A quote can go now.
 */
export default function MeasureReview({ c }: { c: BCtx }) {
  const on = c.partner && c.st.sel.rmode === 'mtm';
  const api = useMeasureTeam(c.item.id, on, (mt) => c.st.change((x) => void (x.mt = mt)), c.toast);
  if (!on) return null;
  const mt = c.st.sel.mt;
  const step = c.T.steps.find((s) => s.opts.some((o) => o.t === 'qty'));
  const ready = Boolean(mt && mt.total && mt.done === mt.total);
  return (
    <div className={bx('rule', ready ? '' : 'r')} role="status">
      <span>
        {api.error
          ? `Couldn’t check the measurements: ${api.error}`
          : !mt || !mt.total
            ? 'No people added yet.'
            : ready
              ? `All ${mt.total} measured${mt.locked ? ' and locked' : ''}.`
              : `${mt.done} of ${mt.total} measured. Ordering opens when everyone is measured or has picked a standard size.`}{' '}
        {step && (
          <button type="button" className={bx('lk')} onClick={() => c.st.go(step.id)}>
            {step.n}
          </button>
        )}
      </span>
    </div>
  );
}
