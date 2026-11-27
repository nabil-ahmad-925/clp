'use client';

import Board from '../Board';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import { hidden } from '../engine/art';
import type { View } from '../engine/types';

/**
 * Preview (the design's): every spot as it will be made (material and decoration, hidden layers left out), then the
 * front in each item color (click one to switch).
 */
export default function Preview({ c }: { c: Ctx }) {
  const { s } = c.st;
  const views = c.data.areas.views;
  const nh = Object.values(s.doc.els)
    .flat()
    .filter((e) => hidden(e) && e.k !== 'tpl').length;
  const card = (v: View, i: number, color = s.color) => (
    <div className={cx('d2bx')}>
      <Board v={v} i={i} els={s.doc.els[v.id] ?? []} roster={c.rosterEls(v)} art={c.art} lib={c.data.library} look={s.look} shape={c.item.shape} color={color} rosterMeth={s.doc.roster.cfg.meth} />
    </div>
  );
  return (
    <div className={cx('d2pv')}>
      {nh > 0 && (
        <div className={cx('d3warn i')} style={{ gridColumn: '1/-1' }}>
          <b>Showing the final product</b>
          {nh} hidden {nh > 1 ? 'layers are' : 'layer is'} left out, exactly as it will be printed.
        </div>
      )}
      {views.map((v, i) => (
        <div key={v.id} className={cx('d2card3')}>
          <b style={{ fontSize: 13 }}>{v.name}</b>
          {card(v, i)}
        </div>
      ))}
      {!c.st.wrap &&
        c.colors.slice(0, 6).map(([hex, name]) => (
          <div key={hex} className={cx('d2card3')} style={{ cursor: 'pointer' }} role="button" tabIndex={0} aria-label={`Switch to ${name}`} onClick={() => c.st.set({ color: hex })} onKeyDown={(e) => e.key === 'Enter' && c.st.set({ color: hex })}>
            <b style={{ fontSize: 13 }}>{name}</b>
            {card(views[0], 0, hex)}
          </div>
        ))}
    </div>
  );
}
