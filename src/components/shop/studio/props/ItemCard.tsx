'use client';

import { cx } from '../cx';
import type { Ctx } from '../actions';

/**
 * Nothing selected (the design's d3Props without a layer): the item, its method and how many colors it allows, the
 * look (material and decoration, See All opens the Look panel) and the item color on print spots.
 */
export default function ItemCard({ c }: { c: Ctx }) {
  const { s, view: v } = c.st;
  const lib = c.data.library;
  const M = lib.methods[s.look.meth];
  const look = (k: 'mat' | 'meth', x: string) => {
    c.st.set({ look: { ...s.look, [k]: x } });
    c.toast(k === 'mat' ? `Material: ${lib.materials[x]?.name ?? x}` : `Decoration: ${lib.methods[x]?.name ?? x}`);
  };
  return (
    <>
      <h4>{c.item.name}</h4>
      <p className={cx('d3sm')} style={{ margin: '0 0 12px' }}>
        {M?.name} · {v.wrap ? 'full wrap' : 'print spots'} · {M?.rules.full ? 'full color' : `up to ${M?.rules.maxColors} colors`}
      </p>
      <div className={cx('d3look')}>
        <div className={cx('d3lh')}>
          Look
          <a href="#look" onClick={(e) => (e.preventDefault(), c.st.set({ tool: 'look' }))}>
            See All
          </a>
        </div>
        <label className={cx('d2f')}>
          Material
          <select value={s.look.mat} onChange={(e) => look('mat', e.target.value)}>
            {c.data.look.mats.map((k) => (
              <option key={k} value={k}>
                {lib.materials[k]?.name ?? k}
              </option>
            ))}
          </select>
        </label>
        <label className={cx('d2f')}>
          Decoration
          <select value={s.look.meth} onChange={(e) => look('meth', e.target.value)}>
            {c.data.look.meths.map((k) => (
              <option key={k} value={k}>
                {lib.methods[k]?.name ?? k}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!v.wrap && (
        <>
          <b style={{ fontSize: 13 }}>Item color</b>
          <div className={cx('d2sw')} style={{ margin: '8px 0 4px' }}>
            {c.colors.map(([hex, name]) => (
              <button key={hex} type="button" className={cx(hex === s.color && 'on')} style={{ background: hex }} onClick={() => c.st.set({ color: hex })} aria-label={name} title={name} />
            ))}
          </div>
        </>
      )}
      <p className={cx('d3sm')}>Click something on the canvas to edit it, or add art from the left.</p>
    </>
  );
}
