'use client';

import { cx } from '../cx';
import type { Ctx } from '../actions';
import { hidden, nameOf } from '../engine/art';
import { printSvg } from '../engine/svgOut';
import type { View } from '../engine/types';
import { ElNode } from '../Board';
import HiddenWarning from './HiddenWarning';

/**
 * Print files (the design's): each spot with art, cut to its print area at full size, its pixels at the method's dpi
 * and output, every layer with its width (and an upload's dpi), Download Layered SVG; the roster as a variable-data
 * file. Hidden layers are left out (and said so above).
 */
function download(c: Ctx, v: View) {
  const svg = printSvg(v, c.st.s.doc.els[v.id] ?? [], c.art, c.rosterEls(v));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  a.download = `${c.item.name}-${v.name}`.replace(/[^\w-]+/g, '-').toLowerCase() + '.svg';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 500);
  c.toast(`${v.name} print file downloaded (SVG)`);
}

export default function PrintFiles({ c }: { c: Ctx }) {
  const { s } = c.st;
  const lib = c.data.library;
  const M = lib.methods[s.look.meth];
  const dpi = M?.rules.dpi || c.data.areas.dpi || 300;
  const R = s.doc.roster;
  const used = c.data.areas.views.filter((v) => (s.doc.els[v.id] ?? []).some((e) => !hidden(e)));
  return (
    <div className={cx('d2pf')}>
      <HiddenWarning c={c} />
      {used.map((v) => {
        const els = (s.doc.els[v.id] ?? []).filter((e) => !hidden(e));
        const p = { v, i: 0, els, roster: [], art: c.art, lib, look: s.look, shape: c.item.shape, color: s.color, files: true };
        return (
          <div key={v.id} className={cx('d2card3')}>
            <b>{v.name}</b>
            <div style={{ fontSize: 12.5, color: '#555', lineHeight: 1.45 }}>
              {v.w} × {v.h} in · {Math.round(v.w * dpi)} × {Math.round(v.h * dpi)} px at {dpi} dpi · {String(M?.rules.output ?? '')}
            </div>
            <div className={cx('d2sheet2')} style={{ aspectRatio: `${v.w}/${v.h}` }}>
              {els.map((e) => (
                <ElNode key={e.id} e={e} v={v} p={p} />
              ))}
            </div>
            <div style={{ fontSize: 11, letterSpacing: 1.2, fontWeight: 800, color: '#73592A', margin: '4px 0 6px' }}>
              {els.length} {els.length > 1 ? 'LAYERS' : 'LAYER'} IN THE FILE
            </div>
            {els.map((e) => (
              <div key={e.id} style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between', gap: 8, lineHeight: 1.6 }}>
                <span>{nameOf(e, c.art)}</span>
                <span style={{ color: '#555', whiteSpace: 'nowrap' }}>
                  {e.k === 'tpl' ? 'full panel' : `${(e.w * v.w).toFixed(1)} in wide`}
                  {e.k === 'img' && e.px ? ` · ${Math.round(e.px / (e.w * v.w))} dpi` : ''}
                </span>
              </div>
            ))}
            <div className={cx('d2row')} style={{ marginTop: 12 }}>
              <button type="button" onClick={() => download(c, v)}>
                Download Layered SVG
              </button>
              <button type="button" onClick={() => c.toast(`PNG at ${dpi} dpi is made when you submit`)}>
                PNG {dpi} dpi
              </button>
            </div>
          </div>
        );
      })}
      {!used.length && <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#555' }}>Add art to a spot to see its print file.</p>}
      {R.rows.length > 0 && (
        <div className={cx('d2card3')}>
          <b>Names & numbers</b>
          <div style={{ fontSize: 12.5, color: '#555', lineHeight: 1.5, marginTop: 4 }}>
            {R.rows.length} players · {R.cfg.font} · {lib.methods[R.cfg.meth]?.name} · {R.locked ? 'locked roster' : 'roster not locked yet'}. Sent as a variable-data file (CSV + font + placement) with the back print file.
          </div>
        </div>
      )}
    </div>
  );
}
