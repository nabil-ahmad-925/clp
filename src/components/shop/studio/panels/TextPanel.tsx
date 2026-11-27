'use client';

import { shown } from '../engine/shown';
import { cx } from '../cx';
import { addStyle, addText, type Ctx } from '../actions';
import { fontOf, textSvg } from '../engine/text';

/** Text (the design's d3LPText): the text styles drawn as they look, and plain text to add. */
const PLAIN: [string, string, number, string][] = [
  ['Add a Heading', 'TEAM NAME', 0.7, 'Montserrat'],
  ['Add a Name', 'PLAYER', 0.5, 'Graduate'],
  ['Add a Number', '10', 0.3, 'Saira Condensed'],
  ['Add a Line of Text', 'EST. 2024', 0.45, 'Inter'],
];

export default function TextPanel({ c }: { c: Ctx }) {
  const lib = c.data.library;
  const M = lib.methods[c.st.s.look.meth];
  return (
    <>
      <h4>Text</h4>
      <div className={cx('d2sub')}>Text styles</div>
      <div className={cx('d3sty')}>
        {shown(lib).textStyles.map((s) => {
          const svg = textSvg({ id: 'p', k: 'text', x: 0, y: 0, w: 1, rot: 0, ...lib.textBase, ...s.p, text: s.t, fill: '#111111' }, lib.fonts).svg.replace('preserveAspectRatio="none"', 'preserveAspectRatio="xMidYMid meet"');
          return (
            <button key={s.id} type="button" title={`Add ${s.n}`} onClick={() => addStyle(c, s.id)}>
              <span className={cx('d3sv')} dangerouslySetInnerHTML={{ __html: svg }} />
              {s.n}
            </button>
          );
        })}
      </div>
      <div className={cx('d2sub')}>Plain text</div>
      {PLAIN.map(([label, text, w, font]) => {
        const f = fontOf(lib.fonts, font);
        return (
          <button key={label} type="button" className={cx('d2addt')} onClick={() => addText(c, text, w, font)}>
            <b style={{ fontFamily: f.css, fontWeight: f.weight, fontStyle: f.style, fontSize: 16 }}>{label}</b>
          </button>
        );
      })}
      <p className={cx('d3sm')}>
        Select text on the canvas to change its font, outline, shadow, arc and spacing. Smallest text for {(M?.name ?? '').toLowerCase()}: {M?.rules.minText}.
      </p>
    </>
  );
}
