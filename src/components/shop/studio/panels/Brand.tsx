'use client';

import { shown } from '../engine/shown';
import LicenseCode from './LicenseCode';
import { brandFonts } from '../brandFonts';
import { AssetMark } from '../../WsMock';
import { cx } from '../cx';
import { addArt, addLicensed, addUpload, setSel, type Ctx } from '../actions';
import { brandLogos, isKitLogo } from './brandLogos';
import { fontOf } from '../engine/text';
import type { Licensed } from '../engine/types';

/**
 * Brand & licensed art (the design's d3LPBrand): the brand kit's logos, its colors (onto the selected layer) and
 * fonts (onto selected text), and the licensed art open to this partner. Art not licensed for this product shows dim
 * and says why.
 */
function LicensedTile({ c, l }: { c: Ctx; l: Licensed }) {
  const types = l.rules?.types;
  const no = Boolean(types?.length && !types.includes(c.data.areas.type));
  return (
    <button
      type="button"
      className={cx(no && 'd3dim')}
      title={`${l.n} · ${l.owner}${no ? ` · not licensed for ${c.data.areas.type.toLowerCase()}` : ''}`}
      aria-label={`${no ? 'Not available on this product: ' : 'Add '}${l.n}`}
      onClick={() => (no ? c.toast(`${l.n} isn’t licensed for ${c.data.areas.type.toLowerCase()}`) : addLicensed(c, l.id))}
    >
      {l.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- the licensed artwork CLP uploaded
        <img src={l.src} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
      ) : l.t === 'badge' ? (
        <span style={{ width: 52, height: 52, borderRadius: '50%', background: l.bg, color: '#fff', display: 'grid', placeItems: 'center', font: 'italic 800 13px Montserrat,sans-serif' }}>{l.w}</span>
      ) : (
        <span style={{ font: 'italic 800 13px Montserrat,sans-serif' }}>{l.w}</span>
      )}
      {parseFloat(l.roy) > 0 && <span className={cx('d2lk')}>LICENSED</span>}
    </button>
  );
}

export default function Brand({ c }: { c: Ctx }) {
  const kit = c.brand.kit;
  const fonts = brandFonts(kit.fonts).filter((n) => shown(c.data.library).fonts.some((f) => f.id === n));
  const sel = c.st.sel;
  const logos = brandLogos(kit.logos, c.ws.assets);
  return (
    <>
      <h4>Brand & licensed art</h4>
      <div className={cx('d2sub')}>Your brand kit{c.brand.partner && c.brand.name ? ` · ${c.brand.name}` : ''}</div>
      <div className={cx('d2tiles')}>
        {logos.map((a) => (
          <button key={a.id} type="button" title={`Add ${a.name}`} aria-label={`Add ${a.name}`} onClick={() => (isKitLogo(a) ? void addUpload(c, a) : addArt(c, a.id))}>
            <AssetMark a={a} size={52} />
          </button>
        ))}
      </div>
      {kit.colors.length > 0 && (
        <>
          <div className={cx('d3lab')}>Brand colors</div>
          <div className={cx('d3sw')}>
            {kit.colors.map((col) => (
              <button key={col} type="button" style={{ background: col }} aria-label={`Brand color ${col}`} title={`Apply ${col} to the selected layer`} onClick={() => (sel && sel.k !== 'img' && sel.k !== 'tpl' ? setSel(c, { fill: col }) : c.toast('Select a layer to color it'))} />
            ))}
          </div>
        </>
      )}
      {fonts.length > 0 && (
        <>
          <div className={cx('d3lab')}>Brand fonts</div>
          <div className={cx('d3kc')}>
            {fonts.map((n) => {
              const f = fontOf(c.data.library.fonts, n);
              return (
                <button key={n} type="button" style={{ fontFamily: f.css, fontWeight: f.weight, fontStyle: f.style }} title={`Use ${n}`} onClick={() => (sel?.k === 'text' ? setSel(c, { font: n }) : c.toast('Select text to use this font'))}>
                  {n}
                </button>
              );
            })}
          </div>
        </>
      )}
      {c.data.library.licensed.length > 0 && (
        <>
          <div className={cx('d2sub')}>Licensed for you</div>
          <div className={cx('d2tiles')}>
            {c.data.library.licensed.map((l) => (
              <LicensedTile key={l.id} c={c} l={l} />
            ))}
          </div>
        </>
      )}
      {c.brand.partner && <LicenseCode />}
      <p className={cx('d3sm')}>Only art you’re allowed to use shows here. Its rules (products, methods, size, placement) are checked live in Print check, and royalties are added to the price.</p>
    </>
  );
}
