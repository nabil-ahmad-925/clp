'use client';

import { useState } from 'react';
import { cx } from './cx';

/**
 * Small pieces the studio's panels share: a row of palette swatches (the design's d3Sw) and a field that commits on
 * Enter or when it loses focus (the design's change events), so typing a size doesn't add an undo step per key.
 */
export function Swatches({ palette, cur, pick, label = '', off }: { palette: string[]; cur?: string | null; pick: (c: string) => void; label?: string; off?: { on: boolean; pick: () => void; label: string } }) {
  return (
    <div className={cx('d3sw')}>
      {off && <button type="button" className={cx('d3off', off.on && 'on')} onClick={off.pick} aria-label={off.label} title={off.label} />}
      {palette.map((c) => (
        <button key={c} type="button" className={cx(cur === c && 'on')} style={{ background: c }} onClick={() => pick(c)} aria-label={`${label}${c}`} title={c} />
      ))}
    </div>
  );
}

type FieldProps = { label: string; value: string | number; commit?: (v: string) => void; type?: string; step?: string; min?: number; max?: number; disabled?: boolean; title?: string };

/** Keyed by its value from outside, so a change made elsewhere (undo, dragging) shows straight away. */
export function Field(p: FieldProps) {
  return <FieldInner key={String(p.value)} {...p} />;
}

function FieldInner({ label, value, commit, type = 'number', step, min, max, disabled, title }: FieldProps) {
  const [v, setV] = useState(String(value));
  // The field's own value (never a render behind, however fast they leave it).
  const done = (now: string) => now !== String(value) && commit?.(now);
  return (
    <label className={cx('d2f')} title={title}>
      {label}
      <input
        type={type}
        step={step}
        min={min}
        max={max}
        value={v}
        disabled={disabled || !commit}
        onChange={(e) => setV(e.target.value)}
        onBlur={(e) => done(e.currentTarget.value)}
        onKeyDown={(e) => e.key === 'Enter' && done(e.currentTarget.value)}
      />
    </label>
  );
}

/** Segmented buttons (the design's d3seg). */
export function Seg<T extends string>({ list, cur, pick }: { list: [T, string][]; cur: T; pick: (v: T) => void }) {
  return (
    <div className={cx('d3seg')}>
      {list.map(([k, n]) => (
        <button key={k} type="button" className={cx(cur === k && 'on')} aria-pressed={cur === k} onClick={() => pick(k)}>
          {n}
        </button>
      ))}
    </div>
  );
}
