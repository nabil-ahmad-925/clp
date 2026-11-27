'use client';

import { shown } from '../../../studio/engine/shown';
import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import { kitPlayer } from '../../kit/kitSvg';
import type { Sel } from '../../types';
import { bx } from '../cx';

/** The kit shows a player's number and name in each font. */
const kitWord = (s: Sel) => {
  const p = kitPlayer(s);
  return `${p.no || '10'} ${String(p.nm || 'RUIZ').toUpperCase().slice(0, 6)}`;
};

/** The lettering font (the design's 'font'): the library's athletic and classic fonts, each showing the words. */
export default function FontOpt({ c, o }: { c: BCtx; o: Opt }) {
  const { sel } = c.st;
  const fonts = shown(c.data.library).fontsWith(String(sel[o.id] ?? '')).filter((f) => /Athletic|Classic/.test(f.group)).slice(0, 8);
  const word = c.T.model === 'kit' ? kitWord(sel) : String(sel.backText || 'TIGERS').toUpperCase().slice(0, 8);
  return (
    <div className={bx('og')}>
      <div className={bx('lb')}>
        {o.n}
        <small>{String(sel[o.id] ?? '')}</small>
      </div>
      <div className={bx('fn')} role="radiogroup" aria-label="Font">
        {fonts.map((f) => (
          <button key={f.id} type="button" role="radio" aria-checked={sel[o.id] === f.id} className={bx(sel[o.id] === f.id && 'on')} style={{ fontFamily: f.css, fontWeight: f.weight, fontStyle: f.style }} aria-label={f.id} title={f.id} onClick={() => c.st.set(o.id, f.id)}>
            {word}
          </button>
        ))}
      </div>
    </div>
  );
}
