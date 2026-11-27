'use client';

import { useState } from 'react';
import type { MField } from '@/content/wsMeasure';
import { frac, parseValue, show, toCm, unitOf } from './engine';
import Fig from './Fig';
import s from './measure.module.css';
import type { MeasureForm } from './useMeasureForm';

/**
 * One measurement on the form (the design's .mt-fl): its figure, how to measure, the box (feet and inches for height),
 * what to fix, and Details (who, body or garment, typical range, why, what to avoid).
 */
function FeetInches({ f, v, set }: { f: MField; v: string; set: (v: string) => void }) {
  // The two boxes as typed (a total alone would turn "5" feet into "5 ft 0 in" while typing).
  const [box, setBox] = useState(() => {
    const n = parseValue(v);
    return typeof n === 'number' && Number.isFinite(n) ? { ft: String(Math.floor(n / 12)), inch: n % 12 ? frac(n % 12) : '' } : { ft: '', inch: '' };
  });
  const join = (ft: string, inch: string) => {
    setBox({ ft, inch });
    if (!ft.trim() && !inch.trim()) return set('');
    const x = parseValue(ft);
    const y = parseValue(inch);
    const ok = (z: number | '') => z === '' || Number.isFinite(z);
    set(ok(x) && ok(y) ? String(Number(x || 0) * 12 + Number(y || 0)) : `${ft} ft ${inch}`);
  };
  return (
    <div className={s.iw}>
      <input className={s.ft} id={`mtv-${f.k}`} value={box.ft} inputMode="numeric" placeholder={String(Math.floor(f.ex / 12))} aria-label={`${f.n} feet`} onChange={(e) => join(e.target.value.slice(0, 3), box.inch)} />
      <span className={s.u}>ft</span>
      <input className={s.ft} value={box.inch} inputMode="decimal" placeholder={String(f.ex % 12)} aria-label={`${f.n} inches`} onChange={(e) => join(box.ft, e.target.value.slice(0, 6))} />
      <span className={s.u}>in</span>
    </div>
  );
}

function Details({ f }: { f: MField }) {
  const [y, a] = [f.rng.y, f.rng.a];
  return (
    <dl className={s.inf}>
      <div>
        <dt>Enter</dt>
        <dd>{f.u === 'lb' ? 'Pounds, a whole number' : f.ftin ? 'Feet and inches, e.g. 5 ft 10 in' : `Inches to the nearest ¼, e.g. ${frac(f.ex)} or ${Math.round(f.ex * 4) / 4}`}</dd>
      </div>
      <div>
        <dt>Who</dt>
        <dd>{f.who === 'helper' ? 'Ask someone to help, it’s hard to do on yourself' : 'You can do this on your own'}</dd>
      </div>
      <div>
        <dt>Measure</dt>
        <dd>{f.kind === 'garment' ? 'The garment: where you want it to end' : 'Your body, not your clothes. We add the room for the fit you pick.'}</dd>
      </div>
      <div>
        <dt>Typical</dt>
        <dd>
          Youth {show(y[0], f)} to {show(y[1], f)} · adult {show(a[0], f)} to {show(a[1], f)}
        </dd>
      </div>
      {f.why && (
        <div>
          <dt>Why</dt>
          <dd>{f.why}</dd>
        </div>
      )}
      {f.mist && (
        <div>
          <dt>Avoid</dt>
          <dd>{f.mist}</dd>
        </div>
      )}
    </dl>
  );
}

export default function FieldRow({ f, form }: { f: MField; form: MeasureForm }) {
  const { d, e, w } = form;
  const v = d.typed[f.k] ?? '';
  const open = form.info.includes(f.k);
  const ex = d.unit === 'cm' ? toCm(f.ex, f.u) : f.u === 'lb' ? f.ex : frac(f.ex);
  return (
    <div className={`${s.fl} ${e[f.k] ? s.bad : ''}`}>
      <Fig k={f.fig || f.k} />
      <div>
        <label htmlFor={`mtv-${f.k}`}>
          {f.n} <small>{f.req ? 'Required' : 'Optional'}</small>
        </label>
        <p className={s.hw}>{f.how}</p>
        {f.ftin && d.unit !== 'cm' ? (
          <FeetInches f={f} v={v} set={(x) => form.type(f.k, x)} />
        ) : (
          <div className={s.iw}>
            <input id={`mtv-${f.k}`} value={v} inputMode="decimal" placeholder={`e.g. ${ex}`} aria-invalid={Boolean(e[f.k])} onChange={(x) => form.type(f.k, x.target.value)} />
            <span className={s.u}>{unitOf(f, d.unit)}</span>
          </div>
        )}
        {e[f.k] ? (
          <div className={s.er} role="alert">
            {e[f.k]}
          </div>
        ) : (
          w[f.k] && <div className={s.wn}>{w[f.k]}</div>
        )}
        <button type="button" className={s.ib} aria-expanded={open} onClick={() => form.toggleInfo(f.k)}>
          {open ? 'Hide Details' : 'Details: Who, Example, Typical Range'}
        </button>
        {open && <Details f={f} />}
      </div>
    </div>
  );
}
