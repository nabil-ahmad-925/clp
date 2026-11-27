'use client';

import { cx } from '../cx';
import type { Ctx } from '../actions';
import { viewIssues } from '../engine/checks';

/** The print check for this view (the design's d2Issues): red must be fixed, amber should be, the rest is information. */
export default function PrintCheck({ c }: { c: Ctx }) {
  const { view: v, els } = c.st;
  const iss = viewIssues(v, els, c.chk);
  return (
    <div className={cx('d2sec')}>
      <h4 style={{ fontSize: 14 }}>Print check</h4>
      {iss.length ? (
        iss.map(([lv, m], i) => (
          <div key={i} className={cx('d2ck', lv === 'r' ? 'r' : lv === 'w' ? 'w' : 'i')}>
            <span>{m}</span>
          </div>
        ))
      ) : (
        <div className={cx('d2ck')}>
          <span>{els.length ? 'Ready to print.' : 'Add art to check it.'}</span>
        </div>
      )}
    </div>
  );
}
