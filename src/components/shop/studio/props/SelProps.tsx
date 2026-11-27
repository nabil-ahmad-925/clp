'use client';

import { cx } from '../cx';
import Icon from '../Icon';
import { arrange, deleteSel, setSel, type Ctx } from '../actions';
import { aspectOf, nameOf } from '../engine/art';
import type { El } from '../engine/types';
import { Field, Swatches } from '../parts';
import TextProps from './TextProps';
import ZoneProps from './ZoneProps';
import { NO_INK } from './inkless';

/**
 * The selected layer (the design's d3Props): its name and Delete, licensed art's terms, the text settings, size and
 * place in inches, turn and opacity, the arrange buttons, and its colors (a graphic's second color when it has one;
 * licensed art whose colors are locked has none).
 */
const ARRANGE = [
  ['cx', 'Center Across'],
  ['cy', 'Center Down'],
  ['top', 'To Top'],
  ['lc', 'Left Chest'],
  ['flip', 'Flip'],
  ['fwd', 'Forward'],
  ['back', 'Backward'],
  ['dup', 'Duplicate'],
] as const;

export default function SelProps({ c, e }: { c: Ctx; e: El }) {
  if (e.k === 'tpl') return <ZoneProps c={c} e={e} />;
  const v = c.st.view;
  const lib = c.data.library;
  const M = lib.methods[c.st.s.look.meth];
  const l = e.lib ? lib.licensed.find((x) => x.id === e.lib) : null;
  const lockCol = Boolean(l && /^No/.test(l.recolor));
  const g = e.k === 'gfx' ? lib.graphics.find((x) => x.id === e.g) : null;
  const two = Boolean(g?.s.includes('#c2'));
  const set = (p: Partial<El>) => setSel(c, p);
  // Emboss is relief and laser is one tone: the art's colors don't print (the print check says so too).
  const noInk = NO_INK.includes(c.st.s.look.meth);
  const n = (s: string) => (Number.isFinite(+s) ? +s : null);
  return (
    <>
      <h4>
        {nameOf(e, c.art)}
        <button type="button" className={cx('d3ic')} onClick={() => deleteSel(c)} aria-label="Delete" title="Delete">
          <Icon k="trash" />
        </button>
      </h4>
      {l && (
        <div className={cx('d2ck', !/Auto|None/.test(l.approve) && 'w')}>
          <span>
            <b>Licensed · {l.owner}</b>
            {l.roy} royalty · {l.approve}
            {lockCol ? ' · colors locked' : ''}
          </span>
        </div>
      )}
      {e.k === 'text' && <TextProps c={c} e={e} />}
      <div className={cx('d2sec')}>
        <div className={cx('d2g2')}>
          <Field label="Width (in)" step="0.1" value={(e.w * v.w).toFixed(2)} disabled={e.lock} commit={(s) => n(s) !== null && set({ w: Math.max(0.02, +s / v.w) })} />
          <Field label="Height (in)" type="text" value={(e.w * v.w * aspectOf(e, c.art)).toFixed(2)} />
          <Field label="From left (in)" step="0.1" value={(e.x * v.w).toFixed(2)} disabled={e.lock} commit={(s) => n(s) !== null && set({ x: +s / v.w })} />
          <Field label="From top (in)" step="0.1" value={(e.y * v.h).toFixed(2)} disabled={e.lock} commit={(s) => n(s) !== null && set({ y: +s / v.h })} />
          <Field label="Rotate (°)" value={Math.round(e.rot || 0)} disabled={e.lock} commit={(s) => n(s) !== null && set({ rot: +s })} />
          <Field label="Opacity (%)" min={10} max={100} value={Math.round((e.op ?? 1) * 100)} commit={(s) => n(s) !== null && set({ op: Math.max(0.1, Math.min(1, +s / 100)) })} />
        </div>
      </div>
      <div className={cx('d2sec')}>
        <div className={cx('d2row')}>
          {ARRANGE.map(([k, label]) => (
            <button key={k} type="button" onClick={() => arrange(c, k)}>
              {label}
            </button>
          ))}
          <button type="button" onClick={() => arrange(c, 'lock')}>
            {e.lock ? 'Unlock' : 'Lock'}
          </button>
        </div>
      </div>
      {noInk && e.k !== 'img' && (
        <div className={cx('d2sec')}>
          <b style={{ fontSize: 13 }}>Color</b>
          <p className={cx('d3sm')} style={{ margin: '6px 0 0' }}>
            {M?.name ?? 'This method'} uses no ink: the art shows {c.st.s.look.meth === 'laser' ? 'as the engraved surface' : 'as raised or pressed metal in the item’s own color'}. Pick Look to change the decoration.
          </p>
        </div>
      )}
      {!noInk && e.k === 'gfx' && (
        <div className={cx('d2sec')}>
          <b style={{ fontSize: 13 }}>Color</b>
          {M && !M.rules.full && (
            <span style={{ fontSize: 12, color: '#555' }}>
              {' '}
              · {M.name}: up to {M.rules.maxColors}
            </span>
          )}
          <div style={{ marginTop: 8 }}>
            <Swatches palette={lib.palette} cur={e.fill || '#FFFFFF'} pick={(fill) => set({ fill })} />
          </div>
          {two && (
            <>
              <label className={cx('d3cb')} style={{ marginTop: 12 }}>
                <input type="checkbox" checked={e.two !== false} onChange={(x) => set({ two: x.target.checked })} />
                Two-color
              </label>
              {e.two !== false && (
                <>
                  <div className={cx('d3lab')}>Second color</div>
                  <Swatches palette={lib.palette} cur={e.fill2 || '#DCBD7D'} pick={(fill2) => set({ fill2 })} />
                </>
              )}
            </>
          )}
        </div>
      )}
      {!noInk && e.k === 'art' && !lockCol && (
        <div className={cx('d2sec')}>
          <b style={{ fontSize: 13 }}>Color</b>
          <div style={{ marginTop: 8 }}>
            <Swatches palette={lib.palette} cur={e.fill || '#FFFFFF'} pick={(fill) => set({ fill })} />
          </div>
        </div>
      )}
    </>
  );
}
