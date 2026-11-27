'use client';

import type { BCtx } from '../../ctx';
import { kitGkClose, kitRosCheck } from '../check';
import { kitSvg } from '../kitSvg';
import { kx } from './kx';

/** The kit's review extras (the design's kitReview): the front and back, and what to fix before ordering. */
export function KitReviewTop({ c }: { c: BCtx }) {
  const s = c.st.sel;
  return (
    <div className={kx('krv')}>
      {(['front', 'back'] as const).map((x) => (
        <div key={x}>
          <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: kitSvg(s, x, { ...c.draw, uid: `kr${x}` }) }} />
          <span>{x === 'front' ? 'Front' : 'Back'}</span>
        </div>
      ))}
    </div>
  );
}

export function KitWarnings({ c }: { c: BCtx }) {
  const s = c.st.sel;
  const err = kitRosCheck(c.T, s, c.data.library.fonts).err;
  const names = c.T.steps.find((x) => x.id === 'names');
  const link = (t: string) =>
    names ? (
      <button type="button" className={kx('lk')} onClick={() => c.st.go('names')}>
        {t}
      </button>
    ) : (
      t
    );
  return (
    <>
      {err > 0 && (
        <div className={kx('rule r')}>
          <span>
            {err} roster {err === 1 ? 'issue' : 'issues'} to fix in {link(names?.n ?? 'Names & numbers')} before ordering. You can still request a quote.
          </span>
        </div>
      )}
      {kitGkClose(c.T, s) && (
        <div className={kx('rule r')}>
          <span>Goalkeeper colors are too close to the outfield kit. {link('Change them')}</span>
        </div>
      )}
    </>
  );
}
