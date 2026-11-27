'use client';

import { shown } from '../engine/shown';
import { useState } from 'react';
import { cx } from '../cx';
import { setSel, type Ctx } from '../actions';
import { fontOf } from '../engine/text';
import { lum } from '../engine/svg';
import type { El } from '../engine/types';
import { Field, Seg, Swatches } from '../parts';
import { NO_INK } from './inkless';

/**
 * A text layer's settings (the design's d3Props for text): the words (Enter for a second line), a style, the font by
 * group, fill, single or double outline with their colors and widths, a drop shadow, arc, height, spacing, a script
 * tail and stacking lines. Each change is one undo step.
 */
const GROUPS = ['Athletic', 'Script', 'Classic', 'Clean'];
const ARCS: ['40' | '0' | '-40', string][] = [
  ['40', 'Arc Up'],
  ['0', 'Straight'],
  ['-40', 'Arc Down'],
];

function TextBox({ c, e }: { c: Ctx; e: El }) {
  const [t, setT] = useState(String(e.text ?? ''));
  const done = (now: string) => now !== e.text && setSel(c, { text: now || ' ' });
  return (
    <label className={cx('d2f')}>
      Text
      <textarea className={cx('d3ta')} rows={2} value={t} aria-label="Text" onChange={(x) => setT(x.target.value)} onBlur={(x) => done(x.currentTarget.value)} />
    </label>
  );
}

export default function TextProps({ c, e }: { c: Ctx; e: El }) {
  const lib = c.data.library;
  const pal = lib.palette;
  const set = (p: Partial<El>) => setSel(c, p);
  // Emboss and laser use no ink (SelProps says so under Color).
  const noInk = NO_INK.includes(c.st.s.look.meth);
  const ol = !e.stroke ? 'none' : e.ol2 ? 'double' : 'single';
  const multi = String(e.text).includes('\n');
  const first = String(e.text).split('\n')[0];
  const prev = first.slice(0, 12) + (first.length > 12 ? '…' : '');
  const cur = fontOf(lib.fonts, e.font).id;
  const outline = (m: 'none' | 'single' | 'double') => {
    const k = lum(e.fill || '#FFFFFF') > 0.5 ? '#111111' : '#FFFFFF';
    if (m === 'none') set({ stroke: null, ol2: null });
    else if (m === 'single') set({ stroke: e.stroke || '#DCBD7D', ol2: null, ow: e.ow || 5 });
    else set({ stroke: e.stroke || '#DCBD7D', ol2: e.ol2 || k, ow: e.ow || 5, ow2: e.ow2 || 5 });
  };
  const num = (k: 'ow' | 'ow2' | 'arc' | 'sy' | 'ls', v: string) => {
    if (k === 'sy') set({ sy: Math.max(0.6, Math.min(1.8, (+v || 100) / 100)) });
    else if (k === 'arc') set({ arc: Math.max(-100, Math.min(100, +v || 0)) });
    else set({ [k]: Math.max(0, +v || 0) });
  };
  return (
    <>
      <TextBox key={e.id + String(e.text)} c={c} e={e} />
      <p className={cx('d3sm')} style={{ marginTop: 4 }}>
        Press Enter for a second line.
      </p>
      <div className={cx('d2sub')}>Style</div>
      <div className={cx('d3chips')}>
        {shown(lib).textStyles.map((s) => (
          <button key={s.id} type="button" onClick={() => (set({ ...lib.textBase, ...s.p }), c.toast(`${s.n} applied`))}>
            {s.n}
          </button>
        ))}
      </div>
      <div className={cx('d2sub')}>Font</div>
      <div className={cx('d3fl')} role="listbox" aria-label="Font">
        {GROUPS.map((g) => (
          <div key={g} style={{ display: 'contents' }}>
            <div className={cx('d3fg')}>{g.toUpperCase()}</div>
            {shown(lib)
              .fontsWith(cur)
              .filter((f) => f.group === g)
              .map((f) => (
                <button key={f.id} type="button" role="option" aria-selected={cur === f.id} className={cx(cur === f.id && 'on')} onClick={() => set({ font: f.id })}>
                  <span style={{ fontFamily: f.css, fontWeight: f.weight, fontStyle: f.style }}>{prev.trim() || 'Aa'}</span>
                  <small>{f.id}</small>
                </button>
              ))}
          </div>
        ))}
      </div>
      {!noInk && (
        <>
          <div className={cx('d2sub')}>Fill</div>
          <Swatches palette={pal} cur={e.fill || '#FFFFFF'} pick={(fill) => set({ fill })} />
        </>
      )}
      <div className={cx('d2sub')}>Outline</div>
      <Seg
        list={[
          ['none', 'None'],
          ['single', 'Single'],
          ['double', 'Double'],
        ]}
        cur={ol}
        pick={outline}
      />
      {e.stroke && (
        <>
          <div className={cx('d3lab')}>Inner outline</div>
          <Swatches palette={pal} cur={e.stroke} pick={(stroke) => set({ stroke })} />
        </>
      )}
      {e.ol2 && (
        <>
          <div className={cx('d3lab')}>Outer outline</div>
          <Swatches palette={pal} cur={e.ol2} pick={(ol2) => set({ ol2 })} />
        </>
      )}
      {e.stroke && (
        <div className={cx('d2g2')} style={{ marginTop: 8 }}>
          <Field label="Inner width" value={e.ow || 5} min={1} max={14} commit={(v) => num('ow', v)} />
          {e.ol2 && <Field label="Outer width" value={e.ow2 || 5} min={1} max={14} commit={(v) => num('ow2', v)} />}
        </div>
      )}
      <div className={cx('d2sub')}>Drop shadow</div>
      <Swatches palette={pal} cur={e.sh} pick={(sh) => set({ sh })} label="Shadow " off={{ on: !e.sh, pick: () => set({ sh: null }), label: 'No shadow' }} />
      <div className={cx('d2sub')}>Shape</div>
      <Seg list={ARCS} cur={String(+(e.arc ?? 0)) as '0'} pick={(v) => (multi ? c.toast('Arc works on one line of text') : set({ arc: +v }))} />
      <div className={cx('d3g3')} style={{ marginTop: 8 }}>
        <Field label="Curve" value={+(e.arc ?? 0)} min={-100} max={100} step="5" disabled={multi} title={multi ? 'Arc works on one line' : undefined} commit={(v) => num('arc', v)} />
        <Field label="Height %" value={Math.round((e.sy || 1) * 100)} min={60} max={180} step="5" commit={(v) => num('sy', v)} />
        <Field label="Spacing" value={+(e.ls ?? 0)} min={0} max={60} step="1" commit={(v) => num('ls', v)} />
      </div>
      <label className={cx('d3cb')} style={{ marginTop: 12 }}>
        <input type="checkbox" checked={Boolean(e.tail)} onChange={(x) => set({ tail: x.target.checked })} />
        Script tail under the text
      </label>
      {multi && (
        <label className={cx('d3cb')}>
          <input type="checkbox" checked={Boolean(e.stack)} onChange={(x) => set({ stack: x.target.checked })} />
          Stack lines to the same width
        </label>
      )}
    </>
  );
}
