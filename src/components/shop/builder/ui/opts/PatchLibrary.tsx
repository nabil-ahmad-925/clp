'use client';

import { shown } from '../../../studio/engine/shown';
import { useState } from 'react';
import type { BCtx } from '../../ctx';
import type { Spot } from '../../jacket/palette';
import type { Patch } from '../../types';
import { bx } from '../cx';

/** A patch from the library (the design's libFor): letters, a number or short name, years, or an icon. */
const TABS: [Patch['cat'], string][] = [
  ['L', 'Letters'],
  ['N', 'Numbers'],
  ['Y', 'Years'],
  ['I', 'Icons'],
];
const YEARS = ['’26', '’27', '’28', '’29', '2026', '2027', '2028', '2029'];
const ICONS = ['ball', 'basketball', 'football', 'baseball', 'volleyball', 'hockey', 'tennis', 'trophy', 'star', 'crest', 'shield', 'laurel', 'flame', 'bolt', 'medal'];

function NumberField({ c, sp, p }: { c: BCtx; sp: Spot; p: Patch }) {
  const [v, setV] = useState(p.cat === 'N' ? p.val : '');
  return (
    <>
      <label className={bx('mini2')} htmlFor={`bdpn-${sp.k}`}>
        Number or short name
      </label>
      <input
        className={bx('tx')}
        id={`bdpn-${sp.k}`}
        maxLength={4}
        value={v}
        placeholder="e.g. 23 or ANA"
        autoComplete="off"
        onChange={(e) => {
          const x = e.target.value.toUpperCase().slice(0, 4);
          setV(x);
          c.st.setPatch(sp.k, { cat: 'N', val: x || '23' });
        }}
      />
    </>
  );
}

export default function PatchLibrary({ c, sp, p }: { c: BCtx; sp: Spot; p: Patch }) {
  const tab = (c.st.tab[sp.k] as Patch['cat']) || p.cat || sp.lib;
  const pick = (cat: Patch['cat'], val: string) => c.st.setPatch(sp.k, { cat, val });
  // CLP's Design library: what's turned off isn't offered (a patch already using it keeps it).
  const graphics = shown(c.data.library).graphics;
  return (
    <>
      <div className={bx('sub')} role="tablist">
        {TABS.map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={bx(tab === k && 'on')} onClick={() => c.st.setTab((t) => ({ ...t, [sp.k]: k }))}>
            {n}
          </button>
        ))}
      </div>
      {tab === 'L' && (
        <div className={bx('lib')} role="radiogroup" aria-label="Letters">
          {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => (
            <button key={l} type="button" role="radio" aria-checked={p.cat === 'L' && p.val === l} className={bx(p.cat === 'L' && p.val === l && 'on')} onClick={() => pick('L', l)}>
              {l}
            </button>
          ))}
        </div>
      )}
      {tab === 'N' && <NumberField c={c} sp={sp} p={p} />}
      {tab === 'Y' && (
        <div className={bx('lib yr')} role="radiogroup" aria-label="Years">
          {YEARS.map((y) => (
            <button key={y} type="button" role="radio" aria-checked={p.cat === 'Y' && p.val === y} className={bx(p.cat === 'Y' && p.val === y && 'on')} onClick={() => pick('Y', y)}>
              {y}
            </button>
          ))}
        </div>
      )}
      {tab === 'I' && (
        <div className={bx('lib ic')} role="radiogroup" aria-label="Icons">
          {ICONS.map((k) => graphics.find((g) => g.id === k))
            .filter((g): g is NonNullable<typeof g> => Boolean(g))
            .map((g) => (
              <button key={g.id} type="button" role="radio" aria-checked={p.cat === 'I' && p.val === g.id} className={bx(p.cat === 'I' && p.val === g.id && 'on')} aria-label={g.n} title={g.n} onClick={() => pick('I', g.id)}>
                <svg viewBox={g.vb} dangerouslySetInnerHTML={{ __html: g.s.replace(/#c1/g, '#111').replace(/#c2/g, '#C9A24B') }} />
              </button>
            ))}
        </div>
      )}
    </>
  );
}
