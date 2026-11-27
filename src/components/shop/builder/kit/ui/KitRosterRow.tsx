'use client';

import type { RowIssue } from '../../../studio/engine/roster';
import type { BCtx } from '../../ctx';
import type { Player } from '../kitJersey';
import { kx } from './kx';

/** One player in the roster table: name, number, size, keeper, preview and remove; its first problem under it. */
type Row = Player & { sz: string };
type Props = { c: BCtx; i: number; x: Row; is: RowIssue[]; sizes: string[]; gkOn: boolean; pv: boolean; edit: (i: number, p: Partial<Row>) => void; remove: (i: number) => void; preview: (i: number) => void };
const EYE = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export default function KitRosterRow({ c, i, x, is, sizes, gkOn, pv, edit, remove, preview }: Props) {
  const cl = (f: string) => (is.some((e) => e.f === f && e.lv === 'r') ? 'bad' : is.some((e) => e.f === f) ? 'warn' : '');
  const msg = is.find((e) => e.lv === 'r') ?? is[0];
  const bad = is.some((e) => e.lv === 'r');
  return (
    <>
      <tr className={kx(bad && 'er', pv && 'pv')}>
        <td className={kx('n')}>{i + 1}</td>
        <td>
          <input className={kx(cl('nm'))} value={x.nm} placeholder={c.st.sel.nnName === '1' ? 'Name' : 'Name, optional'} aria-label={`Player ${i + 1} name`} maxLength={20} autoComplete="off" data-kr={`${i}|nm`} onChange={(e) => edit(i, { nm: e.target.value })} />
        </td>
        <td>
          <input className={kx(cl('no'))} value={x.no} placeholder="No." inputMode="numeric" aria-label={`Player ${i + 1} number`} maxLength={3} autoComplete="off" onChange={(e) => edit(i, { no: e.target.value })} />
        </td>
        <td>
          <select className={kx(cl('sz'))} value={x.sz} aria-label={`Player ${i + 1} size`} onChange={(e) => edit(i, { sz: e.target.value })}>
            <option value="">Size</option>
            {sizes.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </td>
        {gkOn && (
          <td className={kx('c')}>
            <input type="checkbox" checked={Boolean(x.gk)} aria-label={`Player ${i + 1} is a goalkeeper`} onChange={(e) => edit(i, { gk: e.target.checked })} />
          </td>
        )}
        <td className={kx('a')}>
          <button type="button" aria-label={`Preview player ${i + 1} on the kit`} title="Preview on the kit" onClick={() => preview(i)}>
            {EYE}
          </button>
          <button type="button" aria-label={`Remove player ${i + 1}`} title="Remove" onClick={() => remove(i)}>
            ×
          </button>
        </td>
      </tr>
      {msg && (
        <tr className={kx('msg')}>
          <td />
          <td colSpan={gkOn ? 5 : 4}>
            <span className={kx(msg.lv === 'r' ? 'r' : 'w')}>{msg.m}</span>
          </td>
        </tr>
      )}
    </>
  );
}
