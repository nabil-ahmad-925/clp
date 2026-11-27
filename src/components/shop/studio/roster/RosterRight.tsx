'use client';

import { useState } from 'react';
import Icon from '../Icon';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import type { RosterCheck } from '../engine/roster';
import { rEdit, rosterSizes } from './rosterActions';

/**
 * The roster check (the design's d3RosRight): how many problems, uppercase and duplicate numbers, the problems by
 * row, sizes against the product page (and putting the roster's there), then the spelling tick and Lock Roster.
 * Unlocking asks why, and the note stays with the order.
 */
const FIELD = { sz: 'Size', nm: 'Name', no: 'Number', ini: 'Initials', q: 'Qty' };

/** The roster's pieces by size don't match the product page's. */
export const mismatch = (c: Ctx, ck: RosterCheck) => {
  const pg = c.page;
  if (!pg || !c.st.s.doc.roster.rows.length) return false;
  if (ck.tot !== pg.tot) return true;
  return [...new Set([...Object.keys(ck.by), ...Object.keys(pg.by)])].some((z) => (ck.by[z] || 0) !== (pg.by[z] || 0));
};

function Sizes({ c, ck }: { c: Ctx; ck: RosterCheck }) {
  const pg = c.page;
  const R = c.st.s.doc.roster;
  if (!pg) return <p className={cx('d3sm')} style={{ margin: 0 }}>Open the studio from the product page to compare quantities.</p>;
  if (!R.rows.length) return <p className={cx('d3sm')} style={{ margin: 0 }}>Add players to compare.</p>;
  const order = rosterSizes(c);
  const all = [...new Set([...Object.keys(ck.by), ...Object.keys(pg.by)])].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const bad = mismatch(c, ck);
  return (
    <>
      <table className={cx('d3szt')}>
        <thead>
          <tr>
            <th>Size</th>
            <th>Roster</th>
            <th>Product page</th>
          </tr>
        </thead>
        <tbody>
          {all.map((z) => (
            <tr key={z}>
              <td>{z}</td>
              <td>{ck.by[z] || 0}</td>
              <td className={cx((ck.by[z] || 0) !== (pg.by[z] || 0) && 'x')}>{pg.by[z] || 0}</td>
            </tr>
          ))}
          <tr>
            <td>
              <b>Total</b>
            </td>
            <td>
              <b>{ck.tot}</b>
            </td>
            <td className={cx(ck.tot !== pg.tot && 'x')}>
              <b>{pg.tot}</b>
            </td>
          </tr>
        </tbody>
      </table>
      {bad && (
        <>
          <div className={cx('d2ck w')} style={{ marginTop: 8 }}>
            <span>
              The roster has {ck.tot} pieces and the product page has {pg.tot}. They must match before you lock.
            </span>
          </div>
          <button type="button" className={cx('d3btn l w')} disabled={R.locked} onClick={() => (c.fillPage({ ...ck.by }), c.toast(`Product page updated to ${ck.tot} pieces`))}>
            Use Roster Quantities on the Product Page
          </button>
        </>
      )}
    </>
  );
}

function Confirm({ c, ck }: { c: Ctx; ck: RosterCheck }) {
  const R = c.st.s.doc.roster;
  const [note, setNote] = useState('');
  const bad = mismatch(c, ck);
  const can = R.rows.length > 0 && !ck.err && !bad && R.checked;
  const proof = (
    <button type="button" className={cx('d3btn l w')} style={{ marginTop: 8 }} onClick={() => c.st.set({ rt: 'proof' })}>
      <Icon k="print" />
      Proof Sheet
    </button>
  );
  const today = new Date().toISOString().slice(0, 10);
  if (R.locked)
    return (
      <>
        <div className={cx('d3ok')}>
          <b>Roster locked</b>
          {R.rows.length} players are frozen into this order. {R.log.length ? `Last change: ${R.log[R.log.length - 1].note}` : ''}
        </div>
        {proof}
        <label className={cx('d2f')} style={{ marginTop: 12 }}>
          Need a change? Say why
          <textarea className={cx('d3ta')} value={note} placeholder="e.g. Ana changed to #12" onChange={(e) => setNote(e.target.value)} />
        </label>
        <button
          type="button"
          className={cx('d3btn l w')}
          style={{ marginTop: 8 }}
          onClick={() => {
            const n = note.trim().slice(0, 200);
            if (!n) return c.toast('Add a short note about what is changing');
            c.st.edit((d) => Object.assign(d.roster, { locked: false, checked: false, log: [...d.roster.log, { at: today, note: n }] }));
            setNote('');
            c.toast('Roster unlocked · your note is saved with the order');
          }}
        >
          Unlock Roster
        </button>
      </>
    );
  return (
    <>
      <label className={cx('d3cb')}>
        <input type="checkbox" checked={R.checked} disabled={!R.rows.length} onChange={(e) => c.st.edit((d) => (d.roster.checked = e.target.checked))} />I checked the spelling of every name
      </label>
      <button
        type="button"
        className={cx('d3btn w')}
        style={{ marginTop: 8 }}
        disabled={!can}
        onClick={() => {
          c.st.edit((d) => Object.assign(d.roster, { locked: true, log: [...d.roster.log, { at: today, note: `Locked with ${R.rows.length} players` }] }));
          c.toast(`Roster locked into your order · ${R.rows.length} players`);
        }}
      >
        <Icon k="lock" />
        Lock Roster
      </button>
      <p className={cx('d3sm')}>{!R.rows.length ? 'Add players first.' : ck.err ? 'Fix the problems above to lock.' : bad ? 'Match the quantities to lock.' : !R.checked ? 'Tick the spelling check to lock.' : 'Locking freezes names and numbers into your order.'}</p>
      {proof}
    </>
  );
}

export default function RosterRight({ c, ck }: { c: Ctx; ck: RosterCheck }) {
  const R = c.st.s.doc.roster;
  const n = R.rows.length;
  const bad = mismatch(c, ck);
  const list = ck.iss.flatMap((q, i) => q.map((z) => [i, z] as const)).sort((a, b) => (a[1].lv === 'r' ? 0 : 1) - (b[1].lv === 'r' ? 0 : 1));
  return (
    <>
      <h4>Roster check</h4>
      <div className={cx('d3sum', n > 0 && (ck.err ? 'r' : ck.warn || bad ? 'w' : ''))}>
        <b>{!n ? 'No players yet' : ck.err ? `${ck.err} ${ck.err > 1 ? 'problems' : 'problem'} to fix` : bad ? 'Quantities don’t match' : 'Ready to lock'}</b>
        {n} {n === 1 ? 'player' : 'players'} · {ck.tot} pieces{ck.warn ? ` · ${ck.warn} to double-check` : ''}
        {R.trimmed ? ` · ${R.trimmed} extra ${R.trimmed > 1 ? 'spaces' : 'space'} removed` : ''}
      </div>
      {ck.caps && !R.locked && (
        <button type="button" className={cx('d3btn l w')} onClick={() => rEdit(c, (x) => (x.rows.forEach((r) => (r.nm = (r.nm || '').toUpperCase())), (x.checked = false))) && c.toast('All names are now in capitals')}>
          Make All Names Uppercase
        </button>
      )}
      {(ck.dupN > 0 || R.dupOK) && !R.locked && (
        <label className={cx('d3cb')} style={{ marginTop: 8 }}>
          <input type="checkbox" checked={R.dupOK} onChange={(e) => c.st.edit((d) => (d.roster.dupOK = e.target.checked))} />
          Allow the same number twice
        </label>
      )}
      {list.length > 0 && (
        <ul className={cx('d3il')}>
          {list.slice(0, 12).map(([i, z], k) => (
            <li key={k} role="button" tabIndex={0} onClick={() => c.st.set({ rt: 'list', rp: i })} onKeyDown={(e) => e.key === 'Enter' && c.st.set({ rt: 'list', rp: i })}>
              <i className={cx(z.lv)} />
              <span>
                Row {i + 1} · {FIELD[z.f]}: {z.m}
              </span>
            </li>
          ))}
          {list.length > 12 && (
            <li style={{ cursor: 'default' }}>
              <span>+ {list.length - 12} more in the table</span>
            </li>
          )}
        </ul>
      )}
      <div className={cx('d2sec')}>
        <h4 style={{ fontSize: 14 }}>Sizes vs product page</h4>
        <Sizes c={c} ck={ck} />
      </div>
      <div className={cx('d2sec')}>
        <h4 style={{ fontSize: 14 }}>Confirm</h4>
        <Confirm c={c} ck={ck} />
      </div>
    </>
  );
}
