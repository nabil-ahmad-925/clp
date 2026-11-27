'use client';

import { useState } from 'react';
import { parseRoster } from '../../../studio/engine/roster';
import type { BCtx } from '../../ctx';
import { ruleOf, sizesOf } from '../../engine/sel';
import { kitRosCheck } from '../check';
import { rosterOf } from '../kitSvg';
import KitPaste from './KitPaste';
import KitRosterRow from './KitRosterRow';
import { kx } from './kx';

/**
 * The roster (the design's kitRoster, kRosAdd, kRosRm, kRosPrev, kRosParse): each player's name, number, size and
 * keeper, checked as the studio checks a roster; add one, paste a list, preview a player on the kit, remove one.
 */
const MAX = 300;
type Row = { nm: string; no: string; sz: string; gk: boolean };

export default function KitRoster({ c }: { c: BCtx }) {
  const s = c.st.sel;
  const R = rosterOf(s) as Row[];
  const sizes = sizesOf(c.T);
  const C = kitRosCheck(c.T, s, c.data.library.fonts);
  const gkOn = s.gk === '1';
  const mn = ruleOf(c.T, 'minq');
  const [paste, setPaste] = useState(false);
  const pv = Math.min(Number(s.kp) || 0, R.length - 1);
  const setRos = (fn: (L: Row[]) => Row[], extra: Record<string, unknown> = {}) => c.st.change((x) => void Object.assign(x, { ros: fn(rosterOf(x) as Row[]).slice(0, MAX), ...extra }));
  const addOne = () => {
    if (R.length >= MAX) return c.toast(`A roster holds up to ${MAX} players`);
    setRos((L) => [...L, { nm: '', no: '', sz: '', gk: false }]);
    setTimeout(() => [...document.querySelectorAll<HTMLInputElement>('[data-kr$="|nm"]')].at(-1)?.focus(), 30);
  };
  const remove = (i: number) => {
    const x = R[i];
    setRos((L) => L.filter((_, j) => j !== i), { kp: Math.max(0, Math.min(Number(s.kp) || 0, R.length - 2)) });
    c.toast(`${x?.nm || 'Player'} removed`);
  };
  const addList = (t: string) => {
    const P = parseRoster(t, sizes);
    if (!P.rows.length) return c.toast('Nothing to add · one player per line');
    setRos((L) => [...L, ...P.rows.map((x) => ({ nm: x.nm.slice(0, 20), no: x.no.slice(0, 3), sz: x.sz, gk: false }))]);
    setPaste(false);
    c.toast(`${P.rows.length} player${P.rows.length > 1 ? 's' : ''} added${P.trimmed ? ' · extra spaces removed' : ''}`);
  };
  const by = Object.entries(C.by);
  return (
    <div className={kx('og')}>
      <div className={kx('lb')}>
        Roster
        <small>
          {R.length} player{R.length === 1 ? '' : 's'}
          {C.err ? <b className={kx('r')}> · {C.err} to fix</b> : C.warn ? ` · ${C.warn} to check` : R.length ? ' · ready' : ''}
        </small>
      </div>
      {R.length ? (
        <div className={kx('ktw')}>
          <table className={kx('krt')}>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>No.</th>
                <th>Size</th>
                {gkOn && <th>GK</th>}
                <th>
                  <span className={kx('vh')}>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {R.map((x, i) => (
                <KitRosterRow key={i} c={c} i={i} x={x} is={C.iss[i] ?? []} sizes={sizes} gkOn={gkOn} pv={i === pv} edit={(j, p) => setRos((L) => L.map((y, k) => (k === j ? { ...y, ...p } : y)))} remove={remove} preview={(j) => (c.st.set('kp', j), c.st.setSide('back'))} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={kx('hint')} style={{ marginTop: 0 }}>
          No players yet. Add them one at a time or paste a list from a spreadsheet.
        </p>
      )}
      <div className={kx('kra')}>
        <button type="button" className={kx('btn2')} onClick={addOne}>
          Add Player
        </button>
        <button type="button" className={kx('btn2')} aria-expanded={paste} onClick={() => setPaste(!paste)}>
          Paste a List
        </button>
      </div>
      {paste && <KitPaste add={addList} cancel={() => setPaste(false)} />}
      <p className={kx('hint')}>
        {by.length ? `Sizes: ${sizes.filter((z) => C.by[z]).map((z) => `${z} ${C.by[z]}`).join(' · ')}.` : mn ? `Minimum ${mn.n} kits per design.` : ''}
        {by.length && mn?.n && R.length < mn.n ? ` Add at least ${mn.n} players to order.` : ''}
      </p>
      <p className={kx('hint')}>Checked the same way as the studio roster: sizes we offer, names that fit the back, numbers 0 to 99 and duplicates. {s.fit === 'youth' ? 'Youth fit takes youth sizes only.' : sizes.some((z) => /^Y/.test(z)) ? 'Youth sizes are in the list.' : ''}</p>
    </div>
  );
}
