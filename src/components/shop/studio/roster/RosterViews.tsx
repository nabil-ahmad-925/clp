'use client';

import { useRef } from 'react';
import Board from '../Board';
import Icon from '../Icon';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import { backView, type RosterCheck } from '../engine/roster';
import { textSvg } from '../engine/text';
import type { View } from '../engine/types';
import { rosterFill } from './rosterActions';

/**
 * The roster's other tabs (the design's d3RosCenter): one player at true size on the back (Prev, Next, open on the
 * canvas), every player at once, and the proof sheet (names drawn as printed, ready to print and sign).
 */
function Back({ c, v, i }: { c: Ctx; v: View; i: number }) {
  const { s } = c.st;
  return <Board v={v} i={c.data.areas.views.indexOf(v)} els={s.doc.els[v.id] ?? []} roster={c.rosterEls(v, i)} art={c.art} lib={c.data.library} look={s.look} shape={c.item.shape} color={s.color} rosterMeth={s.doc.roster.cfg.meth} />;
}

export function PlayerView({ c }: { c: Ctx }) {
  const R = c.st.s.doc.roster;
  const bv = backView(c.data.areas.views);
  if (!R.rows.length || !bv) return <div className={cx('d3empty')}>{bv ? 'Add players to preview them.' : 'This product has no back print area.'}</div>;
  const n = R.rows.length;
  const i = Math.min(c.st.s.rp, n - 1);
  const x = R.rows[i];
  const y = /^Y/.test(x.sz || '');
  const go = (d: number) => c.st.set({ rp: (i + d + n) % n });
  return (
    <>
      <div className={cx('d3pbar')}>
        <button type="button" className={cx('d3btn l')} aria-label="Previous player" onClick={() => go(-1)}>
          <Icon k="left" />
          Prev
        </button>
        <b>
          Row {i + 1} of {n} · {x.nm || '(no name)'}
          {R.cfg.num ? ` · #${x.no || '–'}` : ''} · {x.sz || 'no size'}
        </b>
        <button type="button" className={cx('d3btn l')} aria-label="Next player" onClick={() => go(1)}>
          Next
          <Icon k="right" />
        </button>
      </div>
      <div className={cx('d3pboard')}>
        <Back c={c} v={bv} i={i} />
      </div>
      <p className={cx('d3pcap')}>
        True size on the {bv.name.toLowerCase()} ({bv.w} × {bv.h} in): name letters {y ? 1.5 : 2} in tall (condensed to fit if needed), number {y ? 6 : bv.wrap ? 10 : 8} in.
      </p>
      <p className={cx('d3pcap')}>
        <button
          type="button"
          className={cx('d3btn l')}
          onClick={() => {
            c.st.set({ vi: c.data.areas.views.indexOf(bv), tool: 'text', sel: null });
            c.toast(`Showing ${x.nm || 'this player'} on the canvas · names and numbers are read-only here`);
          }}
        >
          Open on the Design Canvas
        </button>
      </p>
    </>
  );
}

export function AllPlayers({ c, ck }: { c: Ctx; ck: RosterCheck }) {
  const R = c.st.s.doc.roster;
  const bv = backView(c.data.areas.views);
  if (!R.rows.length || !bv) return <div className={cx('d3empty')}>Add players to see everyone at once.</div>;
  return (
    <div className={cx('d3pall')}>
      {R.rows.map((x, i) => (
        <div key={i} className={cx('d3pc', i === c.st.s.rp && 'on')} role="button" tabIndex={0} onClick={() => c.st.set({ rp: i, rt: 'player' })} onKeyDown={(e) => e.key === 'Enter' && c.st.set({ rp: i, rt: 'player' })}>
          <div className={cx('d3bx')}>
            <Back c={c} v={bv} i={i} />
          </div>
          <b>{x.nm || '(no name)'}</b>
          <span>
            {R.cfg.num ? `#${x.no || '–'} · ` : ''}
            {x.sz || 'no size'}
            {ck.iss[i]?.some((q) => q.lv === 'r') ? ' · needs a fix' : ''}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ProofSheet({ c, ck }: { c: Ctx; ck: RosterCheck }) {
  const R = c.st.s.doc.roster;
  const cfg = R.cfg;
  const ref = useRef<HTMLDivElement>(null);
  const f = rosterFill(c);
  const ink = f === '#111111' ? '#FFFFFF' : f;
  const draw = (text: string) => textSvg({ id: 'p', k: 'text', x: 0, y: 0, w: 1, rot: 0, text, font: cfg.font, fill: ink, stroke: cfg.stroke || null, ow: 4 }, c.data.library.fonts).svg.replace('preserveAspectRatio="none"', 'preserveAspectRatio="xMidYMid meet"');
  const print = () => {
    const w = window.open('', '_blank');
    if (!w || !ref.current) return c.toast('Allow pop-ups to print the proof sheet');
    w.document.write(`<!DOCTYPE html><html><head><title>Proof sheet</title><style>body{font:13px 'Open Sans',Arial,sans-serif;color:#111;padding:24px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;padding:6px 4px;text-align:left}span[data-pn]{display:block;height:30px;background:#2b2b2b;border-radius:4px;padding:3px 6px;box-sizing:border-box}span[data-pn] svg{height:100%;width:auto}button{display:none}</style></head><body>${ref.current.innerHTML}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };
  return (
    <div className={cx('d3proof')} ref={ref}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div>
          <h3>Proof sheet · {c.item.name}</h3>
          <div className={cx('d3sm')} style={{ margin: 0 }}>
            {R.rows.length} players · {ck.tot} pieces · {cfg.font} · {c.data.library.methods[cfg.meth]?.name} · {R.locked ? 'Locked' : 'Draft, not locked yet'}
          </div>
        </div>
        <button type="button" className={cx('d3btn l')} onClick={print}>
          <Icon k="print" />
          Print Proof Sheet
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th style={{ width: 28 }}>#</th>
            <th style={{ width: 56 }}>Size</th>
            <th>Name as printed</th>
            {cfg.num && <th style={{ width: 90 }}>Number</th>}
            {cfg.init && <th style={{ width: 60 }}>Initials</th>}
            <th style={{ width: 40 }}>Qty</th>
          </tr>
        </thead>
        <tbody>
          {R.rows.map((x, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{x.sz}</td>
              <td>{cfg.name && x.nm ? <span className={cx('d3pn')} data-pn dangerouslySetInnerHTML={{ __html: draw(x.nm) }} /> : '—'}</td>
              {cfg.num && <td>{x.no !== '' ? <span className={cx('d3pn')} data-pn style={{ width: 64 }} dangerouslySetInnerHTML={{ __html: draw(String(x.no)) }} /> : '—'}</td>}
              {cfg.init && <td>{(x.ini || '').toUpperCase()}</td>}
              <td>{x.q}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={cx('d3sm')}>Checked by ____________________ &nbsp; Date __________ &nbsp; Spelling is printed exactly as shown.</p>
    </div>
  );
}
