'use client';

import { useRef, useState } from 'react';
import Icon from '../Icon';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import { parseRoster, type RosterCheck } from '../engine/roster';
import type { RosterRow } from '../engine/types';
import { downloadTemplate, rEdit, rosterSizes } from './rosterActions';

/**
 * The roster (the design's d3RosCenter list): one row per player with its problems under it, Add Row, Paste (add or
 * replace), Upload CSV and the blank template. Cells save when they lose focus; extra spaces are trimmed and counted.
 */
type F = keyof RosterRow;

function Cell({ c, i, f, v, cls, ...rest }: { c: Ctx; i: number; f: F; v: string | number; cls: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [x, setX] = useState(String(v));
  const done = (now: string) => now !== String(v) && setCell(c, i, f, now);
  return <input className={cx(cls)} value={x} onChange={(e) => setX(e.target.value)} onBlur={(e) => done(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && done(e.currentTarget.value)} disabled={c.st.s.doc.roster.locked} {...rest} />;
}

function setCell(c: Ctx, i: number, f: F, raw: string) {
  const t = raw.trim().replace(/\s+/g, ' ');
  rEdit(
    c,
    (R) => {
      const row = R.rows[i];
      if (!row) return;
      if (t !== raw && f !== 'q' && f !== 'sz') R.trimmed++;
      if (f === 'q') row.q = Math.max(0, parseInt(t) || 0);
      else row[f] = t;
      R.checked = false;
    },
    { rp: i },
  );
}

function Paste({ c, close }: { c: Ctx; close: () => void }) {
  const [t, setT] = useState('');
  const init = c.st.s.doc.roster.cfg.init;
  const go = (mode: 'add' | 'rep') => {
    const p = parseRoster(t, rosterSizes(c));
    if (!p.rows.length) return c.toast('Nothing to read yet. Paste rows first.');
    if (!rEdit(c, (R) => ((R.rows = mode === 'rep' ? p.rows : [...R.rows, ...p.rows]), (R.trimmed += p.trimmed), (R.checked = false)), { rt: 'list' })) return;
    close();
    c.toast(`${p.rows.length} players read${p.trimmed ? ` · ${p.trimmed} extra spaces removed` : ''}`);
  };
  return (
    <div className={cx('d3paste')}>
      <label className={cx('d2f')}>
        Paste rows from Excel or Google Sheets (Size, Name, Number{init ? ', Initials' : ''}, Qty)
        <textarea className={cx('d3ta')} value={t} onChange={(e) => setT(e.target.value)} placeholder={'YM\tAna Silva\t7\nL\tBen Okafor\t10'} />
      </label>
      <div className={cx('d3rbtns')} style={{ marginTop: 8 }}>
        <button type="button" className={cx('d3btn')} onClick={() => go('add')}>
          Add Rows
        </button>
        <button type="button" className={cx('d3btn l')} onClick={() => go('rep')}>
          Replace Roster
        </button>
        <button type="button" className={cx('d3btn l')} onClick={close}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function RosterTable({ c, ck }: { c: Ctx; ck: RosterCheck }) {
  const R = c.st.s.doc.roster;
  const cfg = R.cfg;
  const [paste, setPaste] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const sizes = rosterSizes(c);
  const cls = (i: number, f: F) => {
    const q = ck.iss[i]?.filter((x) => x.f === f) ?? [];
    return q.some((x) => x.lv === 'r') ? 'r' : q.length ? 'w' : '';
  };
  const add = () => rEdit(c, (x) => x.rows.push({ sz: x.rows.at(-1)?.sz ?? '', nm: '', no: '', ini: '', q: 1 }), { rp: R.rows.length });
  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 500_000) return c.toast('That file is too big for a roster. Use a CSV under 500 KB.');
    const p = parseRoster(await f.text(), sizes);
    if (!p.rows.length) return c.toast('No players found in that file');
    if (rEdit(c, (x) => ((x.rows = [...x.rows, ...p.rows]), (x.trimmed += p.trimmed), (x.checked = false)))) c.toast(`${p.rows.length} players read from ${f.name}`);
  };
  const span = 5 + (cfg.num ? 1 : 0) + (cfg.init ? 1 : 0);
  return (
    <>
      <div className={cx('d3rhd')}>
        <div>
          <h3>Names & numbers</h3>
          <p>One row per player. Paste from a spreadsheet, upload a CSV, or type.</p>
        </div>
        <div className={cx('d3rbtns')}>
          <button type="button" className={cx('d3btn l')} disabled={R.locked} onClick={add}>
            <Icon k="plus" />
            Add Row
          </button>
          <button type="button" className={cx('d3btn l')} disabled={R.locked} onClick={() => setPaste(!paste)}>
            <Icon k="paste" />
            Paste
          </button>
          <button type="button" className={cx('d3btn l')} disabled={R.locked} onClick={() => file.current?.click()}>
            <Icon k="up" />
            Upload CSV
          </button>
          <input ref={file} type="file" accept=".csv,.txt,text/csv" hidden onChange={upload} />
          <button type="button" className={cx('d3btn l')} onClick={() => downloadTemplate(c)}>
            <Icon k="dl" />
            Blank Template
          </button>
        </div>
      </div>
      {paste && <Paste c={c} close={() => setPaste(false)} />}
      {R.rows.length ? (
        <table className={cx('d3rt')}>
          <thead>
            <tr>
              <th>#</th>
              <th>Size</th>
              <th>{cfg.name ? 'Name' : '—'}</th>
              {cfg.num && <th>No.</th>}
              {cfg.init && <th>Init.</th>}
              <th>Qty</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {R.rows.map((x, i) => (
              <RowView key={`${i}${JSON.stringify(x)}`} c={c} x={x} i={i} cls={cls} sizes={sizes} span={span} issues={ck.iss[i] ?? []} />
            ))}
          </tbody>
        </table>
      ) : (
        <div className={cx('d3empty')}>
          <b style={{ display: 'block', color: '#111', fontSize: 15, marginBottom: 4 }}>No players yet</b>
          Paste your team list, upload a CSV or add rows one by one. Download the blank template if you need a starting point.
        </div>
      )}
    </>
  );
}

function RowView({ c, x, i, cls, sizes, span, issues }: { c: Ctx; x: RosterRow; i: number; cls: (i: number, f: F) => string; sizes: string[]; span: number; issues: RosterCheck['iss'][number] }) {
  const R = c.st.s.doc.roster;
  const cfg = R.cfg;
  const opts = (x.sz && !sizes.includes(x.sz) ? [x.sz] : []).concat(sizes);
  return (
    <>
      <tr className={cx('d3rr', i === c.st.s.rp && 'on')}>
        <td className={cx('d3n')}>{i + 1}</td>
        <td>
          <select className={cx(cls(i, 'sz'))} value={x.sz} aria-label={`Row ${i + 1} size`} disabled={R.locked} onChange={(e) => setCell(c, i, 'sz', e.target.value)}>
            <option value="">Size</option>
            {opts.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </td>
        <td>{cfg.name && <Cell c={c} i={i} f="nm" v={x.nm} cls={cls(i, 'nm')} aria-label={`Row ${i + 1} name`} placeholder="Name" />}</td>
        {cfg.num && (
          <td>
            <Cell c={c} i={i} f="no" v={x.no} cls={cls(i, 'no')} inputMode="numeric" aria-label={`Row ${i + 1} number`} />
          </td>
        )}
        {cfg.init && (
          <td>
            <Cell c={c} i={i} f="ini" v={x.ini} cls={cls(i, 'ini')} maxLength={4} aria-label={`Row ${i + 1} initials`} />
          </td>
        )}
        <td>
          <Cell c={c} i={i} f="q" v={x.q} cls={cls(i, 'q')} type="number" min={1} aria-label={`Row ${i + 1} quantity`} />
        </td>
        <td style={{ whiteSpace: 'nowrap' }}>
          <button type="button" className={cx('d3ic')} aria-label={`Preview row ${i + 1}`} title="Preview" onClick={() => c.st.set({ rp: i, rt: 'player' })}>
            <Icon k="eye" />
          </button>
          <button type="button" className={cx('d3ic')} aria-label={`Delete row ${i + 1}`} title="Delete" disabled={R.locked} onClick={() => rEdit(c, (r) => (r.rows.splice(i, 1), (r.checked = false)), { rp: Math.max(0, Math.min(c.st.s.rp, R.rows.length - 2)) })}>
            <Icon k="trash" />
          </button>
        </td>
      </tr>
      {issues.length > 0 && (
        <tr className={cx('d3ri')}>
          <td className={cx('d3iss')} colSpan={span}>
            {issues.map((z, k) => (
              <span key={k} className={cx(z.lv)}>
                {z.m}
              </span>
            ))}
          </td>
        </tr>
      )}
    </>
  );
}
