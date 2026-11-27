'use client';

import { cx } from '../cx';
import { nameOf } from '../engine/art';
import type { El } from '../engine/types';
import { zoneColor, type Ctx } from '../actions';
import { Swatches } from '../parts';

/** A template zone selected (locked, so the pattern stays layered): its color, changed on every panel. */
export default function ZoneProps({ c, e }: { c: Ctx; e: El }) {
  return (
    <>
      <h4>{nameOf(e, c.art)}</h4>
      <div className={cx('d2ck', 'i')}>
        <span>Template layer, locked so the pattern stays layered. Change its color here and it updates on every panel.</span>
      </div>
      <div className={cx('d2sub')}>{e.z} color</div>
      <Swatches palette={c.data.library.palette} cur={e.fill} pick={(f) => e.z && zoneColor(c, e.z, f)} />
      <button type="button" className={cx('d3btn l w')} style={{ marginTop: 16 }} onClick={() => c.st.set({ tool: 'templates' })}>
        Edit Template
      </button>
    </>
  );
}
