'use client';

import { useState } from 'react';
import type { BCtx } from '../../ctx';
import { ONE_SIZE, ruleOf, sizesOf } from '../../engine/sel';
import { qtyOf, readRoster } from '../../engine/sizes';
import MeasurePanel from '../../measure/MeasurePanel';
import type { Opt } from '../../types';
import { bx, money } from '../cx';

/**
 * Sizes & roster (the design's bdSizes): a count per size (larger sizes' extra shown to partners), or a name list
 * (one person per line: name, size, number) read as it's typed, with the lines it couldn't read.
 */
function Roster({ c }: { c: BCtx }) {
  const [t, setT] = useState(String(c.st.sel.roster ?? ''));
  const R = readRoster(t, sizesOf(c.T));
  return (
    <div className={bx('og')}>
      <label htmlFor="bdRos">One person per line: name, size, number (optional)</label>
      <textarea id="bdRos" rows={8} value={t} placeholder={'Ana Ruiz, M, 10\nSam Lee, L\nJo Park, XL, 7'} onChange={(e) => (setT(e.target.value), c.st.set('roster', e.target.value.slice(0, 12000)))} />
      <p className={bx('rost', R.bad.length > 0 && 'w')}>
        {R.rows.length} {c.unit}
        {R.rows.length === 1 ? '' : 's'} read
        {R.bad.length ? ` · check line${R.bad.length > 1 ? 's' : ''} ${R.bad.join(', ')}: use a size from ${sizesOf(c.T)[0]} to ${sizesOf(c.T).at(-1)}` : ''}
      </p>
      <p className={bx('hint')}>Each person’s name prints on their order slip and can go on the front embroidery.</p>
    </div>
  );
}

/** One size (a tent): how many. */
function OneSize({ c, min }: { c: BCtx; min: number }) {
  const n = c.st.sel.sizes?.[ONE_SIZE] || '';
  return (
    <div className={bx('og')}>
      <label htmlFor="bdQty">
        How many {c.unit}s<small>{min > 1 ? `Minimum ${min}` : 'In this design'}</small>
      </label>
      <input
        className={bx('tx')}
        id="bdQty"
        type="number"
        min={0}
        inputMode="numeric"
        value={n}
        placeholder="1"
        onChange={(e) => {
          const q = Math.max(0, Math.min(10000, Math.floor(Number(e.target.value) || 0)));
          c.st.change((s) => void (s.sizes = { [ONE_SIZE]: q }));
        }}
      />
      <p className={bx('hint')}>Not sure yet? Request a quote with a rough count.</p>
    </div>
  );
}

export default function Sizes({ c, o }: { c: BCtx; o: Opt }) {
  const { sel } = c.st;
  const min = Math.max(ruleOf(c.T, 'minq')?.n ?? 1, c.item.min || 1);
  const M = c.data.measure;
  const mode = sel.rmode === 'roster' ? 'roster' : sel.rmode === 'mtm' && M ? 'mtm' : 'sizes';
  if (o.vals.length === 1 && o.vals[0].v === ONE_SIZE) return <OneSize c={c} min={min} />;
  // Made to measure adds a third way (the design's bdSizes): each person's measurements, or a size with adjustments.
  const modes: ['sizes' | 'roster' | 'mtm', string][] = [
    ['sizes', 'Count per Size'],
    ['roster', 'Name List'],
    ...(M ? [['mtm', M.mode === 'adj' ? 'Size + Adjust' : 'Measure Each'] as ['mtm', string]] : []),
  ];
  return (
    <>
      <div className={bx('og')}>
        <div className={bx('seg2')} style={{ gridTemplateColumns: `repeat(${modes.length},1fr)`, marginTop: 0 }} role="radiogroup" aria-label="How to enter sizes">
          {modes.map(([k, n]) => (
            <button key={k} type="button" role="radio" aria-checked={mode === k} className={bx(mode === k && 'on')} onClick={() => c.st.set('rmode', k)}>
              {n}
            </button>
          ))}
        </div>
      </div>
      {mode === 'mtm' ? (
        <MeasurePanel c={c} />
      ) : mode === 'roster' ? (
        <Roster c={c} />
      ) : (
        <div className={bx('og')}>
          <div className={bx('lb')}>
            {c.unit[0].toUpperCase() + c.unit.slice(1)}s per size<small>{qtyOf(sel, sizesOf(c.T))} total</small>
          </div>
          <div className={bx('szg')}>
            {o.vals.map((v) => (
              <label key={v.v}>
                {v.n}
                <small>{v.p && c.partner ? `+${money(v.p)}` : ' '}</small>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={sel.sizes?.[v.v] || ''}
                  placeholder="0"
                  aria-label={`${c.unit}s in size ${v.n}`}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(10000, Math.floor(Number(e.target.value) || 0)));
                    c.st.change((s) => void (s.sizes = { ...s.sizes, [v.v]: n }));
                  }}
                />
              </label>
            ))}
          </div>
          <p className={bx('hint')}>
            {min ? `Minimum ${min} ${c.unit}${min > 1 ? 's' : ''}.` : ''} Not sure yet? Request a quote with a rough count and send sizes later.
          </p>
        </div>
      )}
    </>
  );
}
