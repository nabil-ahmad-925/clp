'use client';

import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import KitUpload from './KitUpload';
import { kx } from './kx';

/**
 * The crest (the design's kitCrest, kCrest, kCrestA): one of the partner's approved logos (their brand kit), an
 * upload, or none. Without approved logos (a guest, or a kit without any) it says how to get one.
 */
const SRC: [string, string][] = [
  ['lib', 'Approved logo'],
  ['up', 'Upload'],
  ['none', 'None'],
];

export default function KitCrest({ c, o }: { c: BCtx; o: Opt }) {
  const s = c.st.sel;
  const logos = c.logos;
  const pickLogo = (src: string, label: string) => {
    c.st.change((x) => void Object.assign(x, { crest: 'lib', crestA: src }));
    c.toast(`Crest: ${label}`);
  };
  return (
    <div className={kx('og')}>
      <div className={kx('lb')}>
        {o.n}
        <small>Left chest · about 3.5 in</small>
      </div>
      <div className={kx('seg2')} style={{ gridTemplateColumns: 'repeat(3,1fr)', marginTop: 0 }} role="radiogroup" aria-label="Crest source">
        {SRC.map(([v, n]) => (
          <button key={v} type="button" role="radio" aria-checked={s.crest === v} className={kx(s.crest === v && 'on')} onClick={() => c.st.set('crest', v)}>
            {n}
          </button>
        ))}
      </div>
      {s.crest === 'lib' &&
        (logos.length ? (
          <>
            <div className={kx('klogos')} role="radiogroup" aria-label="Approved logos">
              {logos.map((l) => (
                <button key={l.src} type="button" role="radio" aria-checked={s.crestA === l.src} className={kx(s.crestA === l.src && 'on')} aria-label={l.label || 'Logo'} onClick={() => pickLogo(l.src, l.label || 'Logo')}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- the partner's own logo */}
                  <img src={l.src} alt="" />
                  <small>{l.label || 'Logo'}</small>
                </button>
              ))}
            </div>
            <p className={kx('hint')}>Logos approved for your account. A new logo is checked by our art team first.</p>
          </>
        ) : (
          <p className={kx('hint')}>{c.partner ? 'No approved logos in your brand kit yet. Upload your crest instead, and our art team checks it first.' : 'Approved logos come from a partner’s brand kit. Upload your crest instead, and our art team checks it first.'}</p>
        ))}
      {s.crest === 'up' && <KitUpload c={c} field="crestUp" title="Upload Your Crest" where="On the left chest" size="about 3.5 in" />}
      {s.crest === 'none' && <p className={kx('hint')}>No crest. The left chest stays clean.</p>}
    </div>
  );
}
