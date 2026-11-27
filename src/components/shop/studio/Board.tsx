'use client';

import { aspectOf, artSvg, hidden, outside, type ArtCtx } from './engine/art';
import { n2 } from './engine/svg';
import type { El, Library, Look, View } from './engine/types';
import { boxOf } from './boxes';
import { cx } from './cx';
import { fxOf, itemSvg, patOf } from './look';

/**
 * One view drawn (the design's d2Board and d2ElHtml): the item in its color with the material's weave (print spots)
 * or the fabric (a full-wrap panel), the print area, every layer and the roster's layers. Interactive on the canvas
 * (the selected layer shows its size and turn handles, a layer outside the area is outlined red, a hidden selected
 * layer shows as a ghost); Preview and print files draw only what will print.
 */
export type BoardProps = {
  v: View;
  i: number;
  els: El[];
  roster: El[];
  art: ArtCtx;
  lib: Library;
  look: Look;
  shape: string;
  color: string;
  rosterMeth?: string;
  interactive?: boolean;
  files?: boolean;
  sel?: string | null;
};

export function ElNode({ e, v, p, ro }: { e: El; v: View; p: BoardProps; ro?: boolean }) {
  const on = Boolean(p.interactive && !ro && e.id === p.sel);
  if (!ro && hidden(e) && !on) return null;
  const ghost = !ro && hidden(e);
  const shown = ghost ? { ...e, op: 1, hid: false } : e;
  const tpl = e.k === 'tpl';
  const bad = p.interactive && !ro && !tpl && outside(v, e, p.art);
  const fx = fxOf(e, p.look, p.lib, { files: p.files, wrap: v.wrap, rosterMeth: ro ? p.rosterMeth : undefined });
  const h = e.w * aspectOf(e, p.art) * (v.w / v.h);
  const style: React.CSSProperties = {
    left: `${n2(e.x * 100)}%`,
    top: `${n2(e.y * 100)}%`,
    width: `${n2(e.w * 100)}%`,
    height: `${n2(h * 100)}%`,
    transform: `translate(-50%,-50%) rotate(${e.rot || 0}deg) scaleX(${e.flip ? -1 : 1})`,
    opacity: shown.op ?? 1,
    ...fx.o,
  };
  return (
    <div className={cx('d2el', on && 'sel', bad && 'bad', tpl && 'd3tpl', ro && 'd3ro', ghost && 'd3ghost')} data-el={ro ? undefined : e.id} style={style}>
      <span className={cx('d3art')} style={fx.i} dangerouslySetInnerHTML={{ __html: artSvg(shown, p.art) }} />
      {on && !e.lock && (
        <>
          <span className={cx('d2hz')} data-h="z" />
          <span className={cx('d2hr')} data-h="r" />
        </>
      )}
    </div>
  );
}

export default function Board(p: BoardProps) {
  const { v } = p;
  const [left, top, w, h] = boxOf(v, p.shape);
  const pat = patOf(p.lib, p.look.mat);
  const ph = n2((64 * v.h) / v.w);
  return (
    <>
      {!v.wrap && <div className={cx('d2mk')} style={{ inset: '9%' }} data-nozoom dangerouslySetInnerHTML={{ __html: itemSvg(p.shape, p.color, pat) }} />}
      <div className={cx('d2area', v.wrap && 'wrap')} data-area={p.i} style={{ left: `${left}%`, top: `${top}%`, width: `${w}%`, height: `${h}%`, ...(p.interactive ? {} : { outline: 'none' }) }}>
        {v.wrap && (
          <div className={cx('d3fab')}>
            {pat && (
              <svg viewBox={`0 0 64 ${ph}`} preserveAspectRatio="none">
                <rect width="64" height={ph} fill={`url(#d3pat-${pat})`} />
              </svg>
            )}
          </div>
        )}
        {p.interactive && (
          <span className={cx('d2lbl')}>
            {v.name} · {v.w} × {v.h} in
          </span>
        )}
        {p.els.map((e) => (
          <ElNode key={e.id} e={e} v={v} p={p} />
        ))}
        {p.roster.map((e) => (
          <ElNode key={e.id} e={e} v={v} p={p} ro />
        ))}
      </div>
    </>
  );
}
