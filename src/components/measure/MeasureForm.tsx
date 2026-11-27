'use client';

import { FITS, SIZES, fieldsOf } from './engine';
import FieldRow from './FieldRow';
import Fig from './Fig';
import s from './measure.module.css';
import MeasureGuide, { BeforeStart } from './MeasureGuide';
import type { MeasureForm as Form } from './useMeasureForm';

/**
 * One person's measurements (the design's mtFormHtml, v19 + v20): adult or youth, the guide, inches or centimeters,
 * every field, fit, and a standard size for anyone unsure. The adjust mode is a standard size with sleeve and length
 * changes. The partner fills it in the builder, the person on their private link.
 */
function Seg<T extends string>({ label, value, opts, set }: { label: string; value: T; opts: [T, string][]; set: (v: T) => void }) {
  return (
    <div className={s.seg} role="radiogroup" aria-label={label}>
      {opts.map(([v, n]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? s.on : ''} onClick={() => set(v)}>
          {n}
        </button>
      ))}
    </div>
  );
}

function Fit({ form }: { form: Form }) {
  if (!form.T.fit) return null;
  return (
    <div>
      <div className={s.fitL}>Fit</div>
      <Seg label="Fit" value={form.d.fit} opts={FITS.map((x) => [x, x])} set={form.fit} />
    </div>
  );
}

function SizeSelect({ form, label }: { form: Form; label: string }) {
  return (
    <select aria-label={label} value={form.d.z} onChange={(e) => form.size(e.target.value)}>
      <option value="">Choose</option>
      {SIZES.map((z) => (
        <option key={z}>{z}</option>
      ))}
    </select>
  );
}

function Adjust({ form }: { form: Form }) {
  const { T, d, e } = form;
  const steps = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
  return (
    <div className={s.f}>
      <p className={s.hw}>Pick the standard size, then adjust if needed.</p>
      <div className={`${s.fl} ${e.z ? s.bad : ''}`}>
        <Fig k="chest" />
        <div>
          <label>Standard size</label>
          <p className={s.hw}>Use the size chart, or the size of a jacket that fits well now.</p>
          <div className={s.iw}>
            <SizeSelect form={form} label="Standard size" />
          </div>
          {e.z && (
            <div className={s.er} role="alert">
              {e.z}
            </div>
          )}
        </div>
      </div>
      {T.adj.map((a) => (
        <div key={a.k} className={s.fl}>
          <Fig k={a.k} />
          <div>
            <label htmlFor={`mta-${a.k}`}>{a.n} adjustment</label>
            <p className={s.hw}>{T.fields.find((f) => f.k === a.k)?.how ?? ''}</p>
            <div className={s.iw}>
              <select id={`mta-${a.k}`} value={String(d.adj[a.k] ?? 0)} onChange={(x) => form.adj(a.k, Number(x.target.value))}>
                {steps
                  .filter((x) => x >= a.min && x <= a.max)
                  .map((x) => (
                    <option key={x} value={String(x)}>
                      {x === 0 ? 'No change' : `${x > 0 ? '+' : ''}${x} in`}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </div>
      ))}
      <Fit form={form} />
    </div>
  );
}

export default function MeasureForm({ form }: { form: Form }) {
  const { T, d, e } = form;
  if (form.mode === 'adj') return <Adjust form={form} />;
  if (form.guide) return <MeasureGuide T={T} back={form.toggleGuide} />;
  const missing = Object.keys(e).length > 0 && !d.z;
  return (
    <div className={s.f}>
      <div className={s.top}>
        <span className={s.tl}>
          Measuring
          <Seg label="Who is being measured" value={d.grp} opts={[['a', 'Adult'], ['y', 'Youth']]} set={form.grp} />
        </span>
        <span className={s.sp} />
        <button type="button" className={s.gb} onClick={form.toggleGuide}>
          How to Measure Guide
        </button>
        <Seg label="Units" value={d.unit} opts={[['in', 'Inches'], ['cm', 'Centimeters']]} set={form.unit} />
      </div>
      <BeforeStart />
      {fieldsOf(T).map((f) => (
        <FieldRow key={f.k} f={f} form={form} />
      ))}
      <Fit form={form} />
      <div className={s.ns}>
        Not sure? Pick a standard US size and we’ll confirm.
        <SizeSelect form={form} label="Standard size instead" />
      </div>
      {missing && (
        <div className={s.er} role="alert">
          Fix the highlighted measurements, or pick a standard size above.
        </div>
      )}
    </div>
  );
}
