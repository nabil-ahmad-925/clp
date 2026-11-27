'use client';

import type { BCtx } from '../../ctx';
import { kitGkClose } from '../check';
import { kitSvg, rosterOf } from '../kitSvg';
import Preview3D from '../../ui/Preview3D';
import Side from '../../ui/Side';
import { kx } from './kx';

/**
 * The kit's preview (the design's kitCenter): front or back, the keeper's jersey beside it with keeper kits on (and
 * whether it contrasts), and on the names step and review a player picker to see each name and number.
 */
export default function KitCenter({ c }: { c: BCtx }) {
  const { st } = c;
  const s = st.sel;
  const R = rosterOf(s);
  const kp = Math.min(Number(s.kp) || 0, R.length - 1);
  const gkOn = s.gk === '1' && c.T.steps.some((x) => x.opts.some((o) => o.id === 'gk')) && st.step !== 'review';
  const gp = R.find((x) => x.gk) ?? { nm: '', no: '1', gk: true };
  const close = kitGkClose(c.T, s);
  return (
    <section className={kx('bc')} aria-label="Preview">
      <Side c={c} />
      {st.v3 ? <Preview3D c={c} /> : <div className={kx('cv')} dangerouslySetInnerHTML={{ __html: kitSvg(s, st.side, { ...c.draw, uid: 'kc' }) }} />}
      {gkOn && !st.v3 && (
        <div className={kx('kgk', close && 'w')}>
          <b>Goalkeeper</b>
          <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: kitSvg(s, st.side, { ...c.draw, uid: 'kg' }, { only: 'jersey', gk: true, player: { nm: gp.nm, no: String(gp.no ?? '1'), gk: true }, label: 'Goalkeeper jersey' }) }} />
          <span>{close ? 'Too close to outfield colors' : 'Clear contrast'}</span>
        </div>
      )}
      {R.length > 0 && !st.v3 && ['names', 'review'].includes(st.step) && (
        <label className={kx('kpp')}>
          Preview player
          <select
            value={kp}
            aria-label="Preview a player"
            onChange={(e) => {
              st.set('kp', Number(e.target.value));
              st.setSide('back');
            }}
          >
            {R.map((x, i) => (
              <option key={i} value={i}>
                {(x.nm || 'No name') + (x.no !== '' && x.no != null ? ` · ${x.no}` : '')}
                {x.gk && s.gk === '1' ? ' · GK' : ''}
              </option>
            ))}
          </select>
        </label>
      )}
      {!st.v3 && <p className={kx('cap')}>Preview. Your free proof shows exact colors, sizes and placement.</p>}
    </section>
  );
}
