'use client';

import { cx } from '../cx';
import type { Ctx } from '../actions';
import { fxSwatch, matSwatch, patOf } from '../look';

/**
 * Material & method (the design's d3LPLook): each material with its weave, each decoration drawn on that material,
 * and the chosen method's rules. The canvas and Preview show both.
 */
export default function Look({ c }: { c: Ctx }) {
  const lib = c.data.library;
  const L = c.st.s.look;
  const bg = c.st.wrap ? '#FFFFFF' : c.st.s.color;
  const pick = (k: 'mat' | 'meth', x: string) => {
    c.st.set({ look: { ...L, [k]: x } });
    c.toast(k === 'mat' ? `Material: ${lib.materials[x]?.name ?? x}` : `Decoration: ${lib.methods[x]?.name ?? x}`);
  };
  const M = lib.methods[L.meth];
  return (
    <>
      <h4>Material & method</h4>
      <p className={cx('d3sm')} style={{ marginTop: 0 }}>
        See how it will really look. The canvas and Preview show the fabric and the decoration effect.
      </p>
      <div className={cx('d2sub')}>Material</div>
      {c.data.look.mats.map((k) => (
        <button key={k} type="button" className={cx('d3card', L.mat === k && 'on')} aria-pressed={L.mat === k} onClick={() => pick('mat', k)}>
          <span className={cx('d3fxs')} dangerouslySetInnerHTML={{ __html: matSwatch(patOf(lib, k), bg) }} />
          <span>
            <b>{lib.materials[k]?.name ?? k}</b>
            <span className={cx('d3d')}>{lib.materials[k]?.about}</span>
          </span>
        </button>
      ))}
      <div className={cx('d2sub')}>Decoration</div>
      {c.data.look.meths.map((k) => {
        const fx = fxSwatch(lib, k, L.mat, bg);
        return (
          <button key={k} type="button" className={cx('d3card', L.meth === k && 'on')} aria-pressed={L.meth === k} onClick={() => pick('meth', k)}>
            <span className={cx('d3fxs')} style={{ background: bg }}>
              <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: matSwatch(patOf(lib, L.mat), bg) }} />
              <span className={cx('d3art')} style={fx.style} dangerouslySetInnerHTML={{ __html: fx.svg }} />
            </span>
            <span>
              <b>{lib.methods[k]?.name ?? k}</b>
              <span className={cx('d3d')}>{lib.methods[k]?.about}</span>
            </span>
          </button>
        );
      })}
      {M && (
        <>
          <div className={cx('d2sub')}>Rules for {M.name.toLowerCase()}</div>
          <ul className={cx('d3rules')}>
            {(M.tips ?? []).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
