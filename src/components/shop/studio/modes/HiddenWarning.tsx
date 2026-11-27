'use client';

import { useState } from 'react';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import { hidden, nameOf } from '../engine/art';
import type { El, View } from '../engine/types';

/**
 * Hidden layers (the design's d3HidAll): they stay in the design but aren't printed. Show them, leave them hidden
 * (said once more, quietly), or delete them (with Undo).
 */
export const hiddenLayers = (c: Ctx) => c.data.areas.views.flatMap((v) => (c.st.s.doc.els[v.id] ?? []).filter((e) => hidden(e) && e.k !== 'tpl').map((e) => [v, e] as [View, El]));

export function hideAll(c: Ctx, how: 'show' | 'del') {
  const H = hiddenLayers(c);
  if (!H.length) return;
  const n = H.length;
  c.st.edit((d) =>
    Object.keys(d.els).forEach((k) => {
      d.els[k] = how === 'show' ? d.els[k].map((e) => (hidden(e) && e.k !== 'tpl' ? { ...e, hid: false, op: e.op === 0 ? 1 : e.op } : e)) : d.els[k].filter((e) => !(hidden(e) && e.k !== 'tpl'));
    }),
  );
  if (how === 'show') c.toast(`${n} ${n > 1 ? 'layers' : 'layer'} showing again · they will be printed`);
  else c.undoBar(`Deleted ${n} hidden ${n > 1 ? 'layers' : 'layer'}`);
}

export default function HiddenWarning({ c }: { c: Ctx }) {
  const [ack, setAck] = useState(false);
  const H = hiddenLayers(c);
  if (!H.length) return null;
  const n = H.length;
  const them = n > 1 ? 'Them' : 'It';
  if (ack)
    return (
      <div className={cx('d3warn i')} style={{ gridColumn: '1/-1' }}>
        <b>
          {n} hidden {n > 1 ? 'layers' : 'layer'} left out of these files
        </b>
        You chose to leave {n > 1 ? 'them' : 'it'} hidden.{' '}
        <button type="button" className={cx('d3lnk')} onClick={() => hideAll(c, 'show')}>
          Show {them}
        </button>
      </div>
    );
  return (
    <div className={cx('d3warn')} style={{ gridColumn: '1/-1' }}>
      <b>
        {n} hidden {n > 1 ? 'layers' : 'layer'} won’t be printed
      </b>
      {H.map(([v, e]) => `${nameOf(e, c.art)} on ${v.name.toLowerCase()}`).join(', ')}. Hidden layers stay in your design but are not sent to the maker.
      <div className={cx('d3wb')}>
        <button type="button" className={cx('d3btn l')} onClick={() => hideAll(c, 'show')}>
          Show {them}
        </button>
        <button type="button" className={cx('d3btn l')} onClick={() => (setAck(true), c.toast('Hidden layers stay in your design and are left out of print files'))}>
          Leave Hidden
        </button>
        <button type="button" className={cx('d3btn l')} onClick={() => hideAll(c, 'del')}>
          Delete {them}
        </button>
      </div>
    </div>
  );
}
