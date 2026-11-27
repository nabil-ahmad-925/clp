'use client';

import type { BCtx } from '../ctx';
import KitOption from '../kit/ui/KitOption';
import type { Opt } from '../types';
import { bx } from './cx';
import Cards from './opts/Cards';
import FontOpt from './opts/FontOpt';
import Patches from './opts/Patches';
import Review from './opts/Review';
import Sizes from './opts/Sizes';
import Swatch from './opts/Swatch';
import TextOpt from './opts/TextOpt';
import UploadOpt from './opts/UploadOpt';

/** The open step (the design's bdPanel): its title and help, its options (or the review), Back and Next. */
function OptionView({ c, o }: { c: BCtx; o: Opt }) {
  if (c.T.model === 'kit') return <KitOption c={c} o={o} />;
  if (o.t === 'cards') return <Cards c={c} o={o} />;
  if (o.t === 'swatch') return <Swatch c={c} o={o} />;
  if (o.t === 'text') return <TextOpt key={o.id} c={c} o={o} />;
  if (o.t === 'font') return <FontOpt c={c} o={o} />;
  if (o.t === 'upload') return <UploadOpt c={c} o={o} />;
  if (o.t === 'patch') return <Patches c={c} o={o} />;
  if (o.t === 'qty') return <Sizes c={c} o={o} />;
  return null;
}

export default function Panel({ c }: { c: BCtx }) {
  const steps = c.T.steps;
  const i = Math.max(0, steps.findIndex((s) => s.id === c.st.step));
  const S = steps[i];
  const nx = steps[i + 1];
  const pv = steps[i - 1];
  return (
    <section className={bx('bp')} aria-labelledby="bdH">
      <div className={bx('bh')}>
        <small>
          STEP {i + 1} OF {steps.length}
        </small>
        <h2 id="bdH">{S.n}</h2>
        {S.d && <p>{S.d}</p>}
      </div>
      <div className={bx('bb')} key={S.id}>
        {S.id === 'review' ? <Review c={c} /> : S.opts.map((o) => <OptionView key={o.id} c={c} o={o} />)}
      </div>
      <div className={bx('bf')}>
        {pv && (
          <button type="button" className={bx('btn2')} onClick={() => c.st.go(pv.id)}>
            Back
          </button>
        )}
        <span className={bx('sp')} />
        {nx && (
          <button type="button" className={bx('btn2 k')} onClick={() => c.st.go(nx.id)}>
            Next: {nx.n}
          </button>
        )}
      </div>
    </section>
  );
}
