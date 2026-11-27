'use client';

import { shown } from '../engine/shown';
import { useState } from 'react';
import { cx } from '../cx';
import { addGfx, type Ctx } from '../actions';
import { gfxSvg } from '../engine/art';

/** Graphics (the design's d3LPGfx): search, categories and the tiles; every graphic recolors. */
export default function Graphics({ c }: { c: Ctx }) {
  const lib = c.data.library;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const k = q.toLowerCase().trim();
  const list = shown(lib).graphics.filter((g) => (cat === 'All' || g.c === cat) && (!k || `${g.n} ${g.c} ${g.tags}`.toLowerCase().includes(k)));
  return (
    <>
      <h4>Graphics</h4>
      <input className={cx('d3q')} placeholder="Search: ball, crest, stars…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search graphics" />
      <div className={cx('d3chips')} style={{ margin: '12px 0' }}>
        {lib.graphicCategories.map((x) => (
          <button key={x} type="button" className={cx(cat === x && 'on')} aria-pressed={cat === x} onClick={() => setCat(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className={cx('d3gt')}>
        {list.length ? (
          list.map((g) => (
            <button key={g.id} type="button" title={`Add ${g.n}`} onClick={() => addGfx(c, g.id)}>
              <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: gfxSvg(lib, g.id, '#111111', '#DCBD7D') }} />
              <span>{g.n}</span>
            </button>
          ))
        ) : (
          <p className={cx('d3sm')} style={{ gridColumn: '1/-1' }}>
            No graphics match. Try “star” or “shield”.
          </p>
        )}
      </div>
      <p className={cx('d3sm')}>Original CLP vector art. Every graphic recolors and two-color graphics take a second color.</p>
    </>
  );
}
