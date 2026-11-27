'use client';

import { useState } from 'react';
import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import { KIT_COL, KIT_GKWAYS, KIT_WAYS, KIT_ZONES, kCN, kDist } from '../colors';
import { kitGkClose } from '../check';
import { colsOf, gkColsOf } from '../kitSvg';
import { kx } from './kx';

/**
 * The kit's color zones (the design's kitZones, kitGkWarn, kWay, kZone, kZc, kGkFix): a colorway sets all four zones;
 * each zone opens its palette. The keeper's colors warn when a referee could mix them up with the outfield kit, with
 * a button that picks the most different colorway.
 */
function GkWarn({ c }: { c: BCtx }) {
  const s = c.st.sel;
  if (!c.T.rules.some((r) => r.k === 'gk' && r.on)) return null;
  if (!kitGkClose(c.T, s))
    return (
      <div className={kx('rule')}>
        <span>Clear contrast with the outfield kit.</span>
      </div>
    );
  const fix = () => {
    const k = colsOf(s);
    let best = 0;
    let bd = -1;
    KIT_GKWAYS.forEach(([, w], i) => {
      const d = Math.min(kDist(w.Primary, k.Primary), kDist(w.Primary, k.Secondary) * 1.6);
      if (d > bd) [bd, best] = [d, i];
    });
    c.st.change((x) => void Object.assign(x, { gkCols: { ...KIT_GKWAYS[best][1] }, gkWay: best }));
    c.toast(`Goalkeeper colors: ${KIT_GKWAYS[best][0]} · clear contrast`);
  };
  return (
    <div className={kx('rule r')}>
      <span>
        Goalkeeper colors are too close to the outfield kit ({kCN(gkColsOf(s).Primary).toLowerCase()} next to {kCN(colsOf(s).Primary).toLowerCase()}). Referees need a clear difference.{' '}
        <button type="button" className={kx('lk')} onClick={fix}>
          Pick a contrasting colorway
        </button>
      </span>
    </div>
  );
}

export default function KitZones({ c, o }: { c: BCtx; o: Opt }) {
  const [open, setOpen] = useState('');
  const gk = o.id === 'gkCols';
  const s = c.st.sel;
  const C = gk ? gkColsOf(s) : colsOf(s);
  const W = gk ? KIT_GKWAYS : KIT_WAYS;
  const wk = gk ? 'gkWay' : 'way';
  const wi = Number(s[wk]);
  const way = (i: number) => {
    c.st.change((x) => void Object.assign(x, { [o.id]: { ...W[i][1] }, [wk]: i }));
    setOpen('');
    c.toast(`${gk ? 'Goalkeeper colors' : 'Colorway'}: ${W[i][0]}`);
  };
  const zone = (z: string, col: string) => c.st.change((x) => void Object.assign(x, { [o.id]: { ...C, [z]: col }, [wk]: -1 }));
  return (
    <div className={kx('og')}>
      <div className={kx('lb')}>
        {gk ? 'Goalkeeper colors' : 'Color zones'}
        <small>{gk ? 'For players marked GK' : wi >= 0 && W[wi] ? W[wi][0] : 'Custom colors'}</small>
      </div>
      <div className={kx('kws')} role="group" aria-label={gk ? 'Goalkeeper colorways' : 'Colorways'}>
        {W.map(([n, w], i) => (
          <button key={n} type="button" className={kx('kw', wi === i && 'on')} aria-pressed={wi === i} onClick={() => way(i)}>
            <span className={kx('dots')}>
              {KIT_ZONES.map((z) => (
                <i key={z} style={{ background: w[z] }} />
              ))}
            </span>
            <span className={kx('t')}>{n}</span>
          </button>
        ))}
      </div>
      <div className={kx('kzs')}>
        {KIT_ZONES.map((z) => (
          <div key={z} className={kx('kz', open === z && 'on')}>
            <button type="button" className={kx('kzh')} aria-expanded={open === z} onClick={() => setOpen(open === z ? '' : z)}>
              <i style={{ background: C[z] }} />
              <b>{z}</b>
              <span>{kCN(C[z])}</span>
              <em>{open === z ? 'Done' : 'Change'}</em>
            </button>
            {open === z && (
              <div className={kx('bsw s')} role="radiogroup" aria-label={`${z} color`}>
                {KIT_COL.map(([n, h]) => {
                  const on = C[z].toLowerCase() === h.toLowerCase();
                  return <button key={h} type="button" role="radio" aria-checked={on} className={kx(on && 'on')} style={{ background: h }} aria-label={n} title={n} onClick={() => zone(z, h)} />;
                })}
              </div>
            )}
          </div>
        ))}
      </div>
      {gk && <GkWarn c={c} />}
    </div>
  );
}
