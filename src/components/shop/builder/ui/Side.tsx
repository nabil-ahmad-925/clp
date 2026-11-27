'use client';

import type { BCtx } from '../ctx';
import { model3dOf } from '../view3d/names';
import { Cube } from '../view3d/ui/icons';
import { bx } from './cx';

/** Front, Back and, for a builder with a 3D model, 3D View (the design's sd group with the v3t toggle). */
export default function Side({ c, sides = true }: { c: BCtx; sides?: boolean }) {
  const { st } = c;
  const on3 = Boolean(model3dOf(c.T));
  if (!sides && !on3) return null;
  return (
    <div className={bx('sd')} role="group" aria-label={on3 ? 'Preview view' : 'Side'} style={{ zIndex: 6 }}>
      {sides &&
        (['front', 'back'] as const).map((x) => {
          const on = !st.v3 && st.side === x;
          return (
            <button key={x} type="button" className={bx(on && 'on')} aria-pressed={on} onClick={() => st.pickSide(x)}>
              {x === 'front' ? 'Front' : 'Back'}
            </button>
          );
        })}
      {on3 && (
        <button type="button" className={bx(st.v3 && 'on')} aria-pressed={st.v3} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => st.setV3(!st.v3)}>
          <span style={{ width: 16, height: 16, display: 'inline-flex' }}>
            <Cube />
          </span>
          <span>3D View</span>
        </button>
      )}
    </div>
  );
}
