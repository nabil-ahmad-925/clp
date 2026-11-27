'use client';

import type { BCtx } from '../../ctx';
import { offReason } from '../../engine/sel';
import type { Opt } from '../../types';
import { kitMini } from '../kitSvg';
import { kpx, kx } from './kx';

/**
 * The kit's choice cards (the design's kitCards, kitToggle): patterns as small jerseys in their colors, the cut,
 * sleeves and fit with a small jersey each, the names and numbers choices as switches, the rest as plain cards.
 */
const ICON = ['cut', 'slv', 'fit'];
const TOGGLE = ['nnName', 'nnFront', 'nnShorts'];

function Toggle({ c, o }: { c: BCtx; o: Opt }) {
  const on = o.vals.find((v) => v.v === '1');
  if (!on) return null;
  const isOn = c.st.sel[o.id] === '1';
  const price = on.p ? ` · ${c.partner ? `${kpx(on.p, true)}${o.id === 'nnName' ? ' each' : ''}` : 'upgrade'}` : '';
  return (
    <div className={kx('ktg')}>
      <span>
        <b>{on.n}</b>
        <small>
          {on.d}
          {price}
        </small>
      </span>
      <button type="button" className={kx('v17sw', isOn && 'on')} role="switch" aria-checked={isOn} aria-label={on.n} onClick={() => c.st.set(o.id, isOn ? '0' : '1')}>
        <i />
      </button>
    </div>
  );
}

export default function KitCards({ c, o }: { c: BCtx; o: Opt }) {
  const s = c.st.sel;
  const cur = o.vals.find((v) => v.v === s[o.id]);
  const mini = (over: Record<string, unknown>, key: string) => ({ __html: kitMini({ ...s, ...over }, { ...c.draw, uid: `km${o.id}${key}` }) });
  if (TOGGLE.includes(o.id)) return <Toggle c={c} o={o} />;
  const head = (
    <div className={kx('lb')}>
      {o.n}
      <small>{cur?.n ?? ''}</small>
    </div>
  );
  if (o.ui === 'pattern')
    return (
      <div className={kx('og')}>
        {head}
        <div className={kx('kpt')} role="radiogroup" aria-label={o.n}>
          {o.vals.map((v) => (
            <button key={v.v} type="button" role="radio" aria-checked={s[o.id] === v.v} className={kx(s[o.id] === v.v && 'on')} onClick={() => c.st.set(o.id, v.v)}>
              <span className={kx('im')} aria-hidden dangerouslySetInnerHTML={mini({ tpl: v.v, jmode: 'tpl', slv: 'short', cut: 'crew' }, v.v)} />
              <b>{v.n}</b>
              <em className={kx(v.p > 0 && 'up')}>{kpx(v.p, c.partner)}</em>
            </button>
          ))}
        </div>
      </div>
    );
  const ic = ICON.includes(o.id);
  const n = o.vals.length;
  return (
    <div className={kx('og')}>
      {head}
      <div className={kx('cards', n === 3 ? 'c3' : n % 2 === 0 && !ic && 'c2')} role="radiogroup" aria-label={o.n}>
        {o.vals.map((v) => {
          const off = offReason(c.T, s, o.id, v.v);
          const on = s[o.id] === v.v;
          return (
            <button key={v.v} type="button" className={kx('cd', on && 'on')} role="radio" aria-checked={on} disabled={Boolean(off)} aria-disabled={Boolean(off)} onClick={() => c.st.set(o.id, v.v)}>
              {ic && <span className={kx('ic')} aria-hidden dangerouslySetInnerHTML={mini({ [o.id]: v.v }, v.v)} />}
              <b>{v.n}</b>
              {v.d && <span>{v.d}</span>}
              {off ? <span className={kx('why')}>{off}</span> : <em className={kx(v.p > 0 && 'up')}>{kpx(v.p, c.partner)}</em>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
