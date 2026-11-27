'use client';

import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import FontOpt from '../../ui/opts/FontOpt';
import TextOpt from '../../ui/opts/TextOpt';
import KitCards from './KitCards';
import KitCrest from './KitCrest';
import KitRoster from './KitRoster';
import KitSponsor from './KitSponsor';
import KitSwatch from './KitSwatch';
import KitUpload from './KitUpload';
import KitZones from './KitZones';
import { kx } from './kx';

/**
 * One kit option (the design's kitOptHtml): only what applies shows (the pattern and zones with the pattern library,
 * the artwork with an upload, shorts and sock colors when they don't match the jersey, the keeper's colors with keeper
 * kits, the scale for patterns that have one).
 */
function hidden(s: Record<string, unknown>, id: string) {
  if (['tpl', 'scale', 'cols'].includes(id) && s.jmode === 'up') return true;
  if (id === 'jart' && s.jmode !== 'up') return true;
  if ((id === 'shortsCol' && s.shorts === 'match') || (id === 'stripeCol' && s.shorts !== 'stripe')) return true;
  if ((id === 'socksCol' && s.socks === 'match') || (id === 'hoopCol' && s.socks !== 'hoops')) return true;
  if (id === 'gkCols' && s.gk !== '1') return true;
  return id === 'scale' && ['halves', 'quarters', 'side', 'yoke'].includes(String(s.tpl));
}

export default function KitOption({ c, o }: { c: BCtx; o: Opt }) {
  if (hidden(c.st.sel, o.id)) return null;
  if (o.t === 'cards') return <KitCards c={c} o={o} />;
  if (o.t === 'swatch') return <KitSwatch c={c} o={o} />;
  if (o.t === 'zones') return <KitZones key={o.id} c={c} o={o} />;
  if (o.t === 'logo') return <KitCrest c={c} o={o} />;
  if (o.t === 'font') return <FontOpt c={c} o={o} />;
  if (o.t === 'roster') return <KitRoster c={c} />;
  if (o.t === 'text') return o.ui === 'sponsor' ? <KitSponsor key={o.id} c={c} o={o} /> : <TextOpt key={o.id} c={c} o={o} />;
  if (o.t === 'upload')
    return (
      <div className={kx('og')}>
        <div className={kx('lb')}>
          {o.n}
          <small>Sublimation file prep applies, one-time</small>
        </div>
        <KitUpload c={c} field="jartUp" title="Upload Your Jersey Design" where="On the jersey" size="full front, 22 × 30 in" />
        <p className={kx('hint')}>A front design at full size, 22 × 30 in. Send the back in the same PDF, and our art team builds every panel and checks it on your proof.</p>
      </div>
    );
  return null;
}
