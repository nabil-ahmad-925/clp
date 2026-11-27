'use client';

import { useRef } from 'react';
import type { BCtx } from '../../ctx';
import { chenOK, patchCount, ruleOf } from '../../engine/sel';
import { VJ_COL, VJ_SPOTS, type Spot } from '../../jacket/palette';
import { patchSvg } from '../../jacket/patch';
import type { Opt, Patch } from '../../types';
import { bx, px } from '../cx';
import PatchLibrary from './PatchLibrary';

/**
 * The jacket's patch spots (the design's bdPatches): each spot with what's on it and its price; the open spot picks
 * its source (library, upload or none), chenille or embroidered (chenille only where the rule allows), and the felt
 * and border colors. Over the patch limit, adding one says so.
 */
const SRC: [Patch['src'], string][] = [
  ['lib', 'Library'],
  ['up', 'Upload'],
  ['none', 'None'],
];
const nameOf = (p: Patch, c: BCtx) => (p.src === 'up' ? `Your art${c.st.ups.find((u) => u.id === p.up)?.file ? ` · ${c.st.ups.find((u) => u.id === p.up)!.file}` : ''}` : p.cat === 'I' ? (c.data.library.graphics.find((g) => g.id === p.val)?.n ?? 'Icon') : `${{ L: 'Letter ', N: '', Y: 'Year ' }[p.cat] ?? ''}${p.val}`);

function SpotBody({ c, sp, p, o }: { c: BCtx; sp: Spot; p: Patch; o: Opt }) {
  const file = useRef<HTMLInputElement>(null);
  const { n, max } = patchCount(c.T, c.st.sel);
  const setSrc = (src: Patch['src']) => {
    if (src !== 'none' && p.src === 'none' && n >= max) return c.toast(`Up to ${max} patches. Remove one to add another.`);
    c.st.setPatch(sp.k, { src });
  };
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const u = await c.upload(f);
    if (u) c.st.setPatch(sp.k, { src: 'up', up: u.id });
  };
  return (
    <div className={bx('psb')}>
      <div className={bx('seg2')} style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }} role="radiogroup" aria-label="Patch source">
        {SRC.map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={p.src === k} className={bx(p.src === k && 'on')} onClick={() => setSrc(k)}>
            {label}
          </button>
        ))}
      </div>
      {p.src === 'lib' && <PatchLibrary c={c} sp={sp} p={p} />}
      {p.src === 'up' && (
        <div style={{ marginTop: 12 }}>
          <button type="button" className={bx('upz')} disabled={c.uploading} onClick={() => file.current?.click()}>
            <b>{c.uploading ? 'Uploading…' : p.up ? 'Replace the Patch Art' : 'Upload Patch Art'}</b>
            <span>PNG, JPG or SVG. Our digitizer turns it into thread.</span>
          </button>
          <input ref={file} type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" hidden onChange={pick} />
          {c.uploadError && <p className={bx('err')}>{c.uploadError}</p>}
        </div>
      )}
      {p.src === 'none' && <p className={bx('hint')} style={{ marginTop: 12 }}>No patch here. Choose Library or Upload to add one.</p>}
      {p.src !== 'none' && (
        <>
          <div className={bx('mini2')}>Style</div>
          <div className={bx('cards c2')} role="radiogroup" aria-label="Patch style">
            {(
              [
                ['chen', 'Chenille', 'Raised, fuzzy varsity look'],
                ['emb', 'Embroidered', 'Flat stitch, fine detail'],
              ] as const
            ).map(([k, label, d]) => {
              const off = k === 'chen' && !chenOK(c.T, sp);
              const key = sp.big ? (k === 'emb' ? 'embBig' : 'chenBig') : k;
              const price = o.vals.find((v) => v.v === key)?.p ?? 0;
              return (
                <button key={k} type="button" className={bx('cd', p.kind === k && 'on')} role="radio" aria-checked={p.kind === k} disabled={off} aria-disabled={off} onClick={() => c.st.setPatch(sp.k, { kind: k })}>
                  <b>{label}</b>
                  <span>{d}</span>
                  {off ? <span className={bx('why')}>Chenille only on chest and back</span> : c.partner ? <em className={bx('up')}>{px(price)}</em> : null}
                </button>
              );
            })}
          </div>
          {(['felt', 'bord'] as const).map((k) => (
            <div key={k}>
              <div className={bx('mini2')}>{k === 'bord' ? 'Border color' : p.kind === 'emb' && p.cat !== 'I' ? 'Thread color' : 'Felt color'}</div>
              <div className={bx('bsw s')} role="radiogroup" aria-label={k === 'bord' ? 'Border color' : 'Felt color'}>
                {VJ_COL.map(([name, hex]) => (
                  <button key={hex} type="button" className={bx(p[k] === hex && 'on')} role="radio" aria-checked={p[k] === hex} style={{ background: hex }} aria-label={name} title={name} onClick={() => c.st.setPatch(sp.k, { [k]: hex })} />
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default function Patches({ c, o }: { c: BCtx; o: Opt }) {
  const { sel } = c.st;
  const { n, max } = patchCount(c.T, sel);
  return (
    <div className={bx('og')}>
      <div className={bx('lb')}>
        Patch spots
        <small>
          {n} of {Number.isFinite(max) ? max : 'any'} patches{String(sel.backText ?? '').trim() ? ' · back arch counts as one' : ''}
        </small>
      </div>
      <div className={bx('ps')}>
        {VJ_SPOTS.map((sp) => {
          const p = sel.patches?.[sp.k];
          if (!p) return null;
          const on = c.st.spot === sp.k;
          const key = sp.big ? (p.kind === 'emb' ? 'embBig' : 'chenBig') : p.kind;
          const price = o.vals.find((v) => v.v === key)?.p ?? 0;
          return (
            <div key={sp.k} className={bx('pspot', on && 'on')}>
              <button type="button" className={bx('psh')} aria-expanded={on} onClick={() => (c.st.setSpot(on ? '' : sp.k), c.st.setSide(sp.side))}>
                <span className={bx('pv')}>{p.src === 'none' ? <span style={{ fontSize: 22, color: '#767676' }}>+</span> : <svg viewBox={`${sp.x - sp.s * 0.62} ${sp.y - sp.s * 0.62} ${sp.s * 1.24} ${sp.s * 1.24}`} dangerouslySetInnerHTML={{ __html: patchSvg(p, sp.x, sp.y, sp.s, c.st.ups, c.data.library.graphics) }} />}</span>
                <span>
                  <b>{sp.n}</b>
                  <span>{p.src === 'none' ? 'Nothing yet' : `${p.kind === 'emb' ? 'Embroidered' : 'Chenille'} · ${nameOf(p, c)}`}</span>
                </span>
                <em>{p.src === 'none' ? 'Add' : c.partner ? px(price) : ''}</em>
              </button>
              {on && <SpotBody c={c} sp={sp} p={p} o={o} />}
            </div>
          );
        })}
      </div>
      {ruleOf(c.T, 'chen') && <div className={bx('rule')}>Chenille is offered on the chest and back. Sleeves are embroidered.</div>}
    </div>
  );
}
