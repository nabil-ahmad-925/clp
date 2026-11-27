'use client';

import { cx } from '../cx';
import { layout, type Ctx } from '../actions';

/** Layouts (the design's): each replaces what's on the spots it uses; undo brings it back. */
export default function Layouts({ c }: { c: Ctx }) {
  return (
    <>
      <h4>Layouts</h4>
      {c.data.library.layouts.map((x) => (
        <button key={x.id} type="button" className={cx('d2addt')} onClick={() => layout(c, x.id)}>
          <b>{x.name}</b>
        </button>
      ))}
      <p className={cx('d3sm')}>Layouts replace what’s on the affected spots. Undo brings it back.</p>
    </>
  );
}
