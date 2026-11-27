'use client';

import { useState } from 'react';
import { cx } from '../cx';
import { applyTemplate, removeTemplate, zoneColor, type Ctx } from '../actions';
import { ZONES } from '../engine/templates';
import type { Zone } from '../engine/types';
import { Seg, Swatches } from '../parts';

/**
 * A template's colors (the design's d3Zones): the colorways, each zone's color (palette, hex or a custom color), the
 * pattern's scale and Remove Template. Each zone is its own locked layer on every panel.
 */
function HexInput({ c, z, value }: { c: Ctx; z: Zone; value: string }) {
  const [v, setV] = useState(value);
  const done = (now: string) => {
    let x = now.trim();
    if (x === value) return;
    if (!/^#?[0-9a-f]{6}$/i.test(x)) {
      setV(value);
      return c.toast('Use a 6-digit hex color like #1F3A68');
    }
    if (x[0] !== '#') x = `#${x}`;
    zoneColor(c, z, x.toUpperCase());
  };
  return <input value={v} maxLength={7} aria-label={`${z} hex color`} spellCheck={false} onChange={(e) => setV(e.target.value)} onBlur={(e) => done(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && done(e.currentTarget.value)} />;
}

export default function Zones({ c }: { c: Ctx }) {
  const cur = c.st.tpl!;
  const lib = c.data.library;
  // CLP's own template names its zones (Design library); the design's say Primary, Secondary, Accent, Trim.
  const names = lib.templates.find((t) => t.id === cur.tid)?.zones;
  const zn = (z: (typeof ZONES)[number]) => names?.[ZONES.indexOf(z)] || z;
  const way = (i: number) => {
    const w = lib.colorways[i];
    c.st.edit((d) => Object.keys(d.els).forEach((k) => (d.els[k] = d.els[k].map((e) => (e.k === 'tpl' && e.z ? { ...e, fill: w.zones[e.z] } : e)))));
    c.toast(`Colorway: ${w.name}`);
  };
  return (
    <>
      <div className={cx('d2sub')}>Colorways</div>
      <div className={cx('d3ways')}>
        {lib.colorways.map((w, i) => (
          <button key={w.name} type="button" onClick={() => way(i)}>
            <i>
              {ZONES.map((z) => (
                <b key={z} style={{ background: w.zones[z] }} />
              ))}
            </i>
            {w.name}
          </button>
        ))}
      </div>
      <div className={cx('d2sub')}>Color zones</div>
      {ZONES.map((z) => (
        <div key={z} className={cx('d3zone')}>
          <div className={cx('d3zh')}>
            <b>{zn(z)}</b>
            <HexInput key={cur.cols[z]} c={c} z={z} value={cur.cols[z]} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Swatches palette={lib.palette} cur={cur.cols[z]} pick={(f) => zoneColor(c, z, f)} label={`${z} `} />
            <label title="Custom color" aria-label={`Custom ${z} color`}>
              <input type="color" value={cur.cols[z]} onChange={(e) => zoneColor(c, z, e.target.value.toUpperCase())} />
            </label>
          </div>
        </div>
      ))}
      <div className={cx('d2sub')}>Pattern scale</div>
      <Seg list={lib.scales} cur={String(cur.p)} pick={(p) => applyTemplate(c, cur.t, +p, cur.cols, cur.tid)} />
      <p className={cx('d3sm')}>Each zone is its own locked layer on every panel, so the print file stays layered.</p>
      <button type="button" className={cx('d3btn l w')} style={{ marginTop: 12 }} onClick={() => (removeTemplate(c), c.toast('Template removed · undo brings it back'))}>
        Remove Template
      </button>
    </>
  );
}
