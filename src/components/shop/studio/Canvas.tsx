'use client';

import { useRef } from 'react';
import Board from './Board';
import { cx } from './cx';
import type { Ctx } from './actions';
import type { El } from './engine/types';

/**
 * The canvas (the design's design mode): the board at the zoom, the selected layer moved by dragging (snapping to the
 * middle), sized by its corner and turned by its top handle, one undo step per gesture; clicking the board clears the
 * selection. Under it the views with how many layers each has; zoom at the top right.
 */
export default function Canvas({ c, roster }: { c: Ctx; roster: El[] }) {
  const { st } = c;
  const { s, view: v, els } = st;
  const area = useRef<HTMLDivElement>(null);

  const down = (ev: React.PointerEvent) => {
    const t = ev.target as HTMLElement;
    const node = t.closest<HTMLElement>('[data-el]');
    if (!node) {
      if (s.sel) st.set({ sel: null });
      return;
    }
    const id = node.dataset.el!;
    const el = els.find((x) => x.id === id);
    if (!el) return;
    if (s.sel !== id) st.set({ sel: id });
    if (el.lock) return;
    const box = area.current?.querySelector('[data-area]')?.getBoundingClientRect();
    if (!box) return;
    ev.preventDefault();
    const h = t.dataset.h;
    const start = { x: ev.clientX, y: ev.clientY, ex: el.x, ey: el.y, ew: el.w };
    const cxp = box.left + el.x * box.width;
    const cyp = box.top + el.y * box.height;
    let moved = false;
    const move = (m: PointerEvent) => {
      if (!moved) {
        if (Math.hypot(m.clientX - start.x, m.clientY - start.y) < 2) return;
        st.mark();
        moved = true;
      }
      st.live((d) => {
        const x = (d.els[v.id] ?? []).find((e) => e.id === id);
        if (!x) return;
        if (h === 'z') {
          const d0 = Math.hypot(start.x - cxp, start.y - cyp) || 1;
          x.w = Math.max(0.03, (start.ew * Math.hypot(m.clientX - cxp, m.clientY - cyp)) / d0);
        } else if (h === 'r') x.rot = Math.round((Math.atan2(m.clientX - cxp, -(m.clientY - cyp)) * 180) / Math.PI);
        else {
          x.x = start.ex + (m.clientX - start.x) / box.width;
          x.y = start.ey + (m.clientY - start.y) / box.height;
          if (Math.abs(x.x - 0.5) < 0.015) x.x = 0.5;
        }
      });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const zoom = (d: number) => st.set({ zoom: Math.max(50, Math.min(160, s.zoom + d)) });
  return (
    <>
      <div ref={area} className={cx('d2board')} style={{ transform: `scale(${s.zoom / 100})` }} onPointerDown={down}>
        <Board v={v} i={s.vi} els={els} roster={roster} art={c.art} lib={c.data.library} look={s.look} shape={c.item.shape} color={s.color} rosterMeth={s.doc.roster.cfg.meth} interactive sel={s.sel} />
      </div>
      <div className={cx('d2views')} role="tablist" aria-label="Print spots">
        {c.data.areas.views.map((x, i) => {
          const L = s.doc.els[x.id] ?? [];
          const n = L.filter((e) => e.k !== 'tpl').length;
          return (
            <button key={x.id} type="button" role="tab" aria-selected={i === s.vi} className={cx(i === s.vi && 'on')} onClick={() => st.set({ vi: i, sel: null })}>
              {x.name}
              <i>{n ? `${n} ${n > 1 ? 'layers' : 'layer'}` : L.length ? 'pattern' : ' '}</i>
            </button>
          );
        })}
      </div>
      <div className={cx('d3zm')} role="group" aria-label="Zoom">
        <button type="button" onClick={() => zoom(-10)} aria-label="Zoom out">
          −
        </button>
        <span>{s.zoom}%</span>
        <button type="button" onClick={() => zoom(10)} aria-label="Zoom in">
          +
        </button>
      </div>
    </>
  );
}
