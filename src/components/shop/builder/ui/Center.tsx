'use client';

import type { BCtx } from '../ctx';
import { jacketSvg } from '../jacket/jacketSvg';
import { VJ_SPOTS } from '../jacket/palette';
import KitCenter from '../kit/ui/KitCenter';
import Preview3D from './Preview3D';
import Side from './Side';
import { TENT_SVG } from '../view3d/tentFlat';
import { bx } from './cx';

/**
 * The preview (the design's bdCenter): front or back; on the patches step each spot can be tapped; on the snaps and
 * lining step a card shows the lining with its photos.
 */
/**
 * A builder without its own drawing: the tent's picture (the design's), else the product's photo; with a 3D model,
 * the 3D View toggle too.
 */
function PhotoCenter({ c }: { c: BCtx }) {
  const src = c.item.photos[0];
  const tent = c.T.model === 'tent';
  return (
    <section className={bx('bc')} aria-label="Preview">
      <Side c={c} sides={false} />
      {c.st.v3 ? (
        <Preview3D c={c} />
      ) : (
        <div className={bx('cv')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {tent ? (
            <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: TENT_SVG }} />
          ) : src ? (
            // eslint-disable-next-line @next/next/no-img-element -- the catalog's own photo
            <img src={src} alt={c.item.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          ) : null}
        </div>
      )}
      {!c.st.v3 && <p className={bx('cap')}>Your choices are listed on the right. Your free proof shows exact colors, sizes and placement.</p>}
    </section>
  );
}

export default function Center({ c }: { c: BCtx }) {
  if (c.T.model === 'kit') return <KitCenter c={c} />;
  const { st } = c;
  const s = st.sel;
  if (c.T.model !== 'jacket') return <PhotoCenter c={c} />;
  const svg = jacketSvg(s, st.side, c.draw);
  return (
    <section className={bx('bc')} aria-label="Preview">
      <Side c={c} />
      {st.v3 ? (
        <Preview3D c={c} />
      ) : (
      <div className={bx('cv')}>
        <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: svg }} />
        {st.step === 'patches' &&
          VJ_SPOTS.filter((x) => x.side === st.side).map((x) => (
            <button key={x.k} type="button" className={bx('phs', st.spot === x.k && 'on')} style={{ left: `${(x.x / 4).toFixed(1)}%`, top: `${(x.y / 4.2).toFixed(1)}%`, width: `${((x.s / 4) * 1.12).toFixed(1)}%`, aspectRatio: '1' }} aria-label={x.n} onClick={() => st.setSpot(x.k)}>
              {st.spot === x.k && <span>{x.sh}</span>}
            </button>
          ))}
      </div>
      )}
      {st.step === 'snaps' && (
        <div className={bx('lin')} aria-label="Lining preview">
          <b>Lining</b>
          <div
            className={bx('q')}
            style={{ background: String(s.linCol ?? '#151515'), backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.07) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.07) 75%),linear-gradient(45deg,rgba(255,255,255,.07) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.07) 75%)', backgroundSize: '16px 16px', backgroundPosition: '0 0,8px 8px' }}
          >
            {(s.linPh ?? []).map((id) => {
              const u = st.ups.find((x) => x.id === id);
              // eslint-disable-next-line @next/next/no-img-element -- their own photo
              return u ? <img key={id} src={u.src} alt="" /> : null;
            })}
          </div>
        </div>
      )}
      {!st.v3 && <p className={bx('cap')}>Preview. Your free proof shows exact colors, sizes and placement.</p>}
    </section>
  );
}
