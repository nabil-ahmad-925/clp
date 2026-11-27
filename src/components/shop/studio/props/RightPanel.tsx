'use client';

import { cx } from '../cx';
import type { Ctx } from '../actions';
import ItemCard from './ItemCard';
import Layers from './Layers';
import PrintCheck from './PrintCheck';
import SelProps from './SelProps';

/** The right side in Design mode: the selected layer (or the item), its layers and the print check. */
export default function RightPanel({ c }: { c: Ctx }) {
  const { sel, s } = c.st;
  if (s.mode !== 'design')
    return (
      <>
        <h4>{s.mode === 'preview' ? 'Preview' : 'Print files'}</h4>
        <p className={cx('d3sm')} style={{ marginTop: 0 }}>
          {s.mode === 'preview'
            ? `Every spot, with the material and decoration effect, as it will be made.${c.st.wrap ? '' : ' Click a color to switch.'}`
            : 'The files our makers receive: cut to each print area at full size, one layer per template zone, logo and text. Fonts are converted to outlines in production.'}
        </p>
      </>
    );
  return (
    <>
      {sel ? <SelProps key={sel.id} c={c} e={sel} /> : <ItemCard c={c} />}
      {sel?.k !== 'tpl' && (
        <>
          <Layers c={c} />
          <PrintCheck c={c} />
        </>
      )}
    </>
  );
}
