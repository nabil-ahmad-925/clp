'use client';

import { useEffect, useRef, useState } from 'react';
import { ASSET_STATUS, WS_COLORS, type WsAsset } from '@/content/wholesale';
import { ACCEPT, useUpload } from '../BrandAssets';
import { favToast } from '../favorites/favToast';
import type { StudioBrand } from '../useStudio';
import { AssetMark } from '../WsMock';
import { LOGO_SIZES, type LogoSize, type Wholesale } from '../wholesaleStore';
import m from './mockup.module.css';

/** The first logos shown before All N Assets (the design's four tiles). */
const FIRST = 4;
type Draft = { lg: string; ic: string; lsz: LogoSize };

/** The tiles shown: the first four (the picked one always among them), or all of them. */
export function shownAssets(list: WsAsset[], picked: string, all: boolean) {
  if (all || list.length <= FIRST) return list;
  const first = list.slice(0, FIRST);
  const cur = list.find((a) => a.id === picked);
  return !cur || first.includes(cur) ? first : [...first.slice(0, FIRST - 1), cur];
}

function Tile({ a, on, onPick }: { a: WsAsset; on: boolean; onPick: () => void }) {
  const ok = a.status === 'ok';
  return (
    <button type="button" className={m.tile} aria-pressed={on} onClick={onPick} data-on={on || undefined}>
      {on && (
        <span className={m.check} aria-hidden>
          ✓
        </span>
      )}
      <AssetMark a={a} size={44} />
      <b>{a.name}</b>
      <em data-wait={!ok || undefined}>{ok ? 'Approved' : ASSET_STATUS[a.status][0]}</em>
    </button>
  );
}

/**
 * Mockup with (the design's centred modal over the catalog): the brand's logos (four, or all of them), Upload New, the
 * item colour and the logo size, changed together and kept only on Apply. Escape, the backdrop, × and Cancel close it.
 */
export default function MockupWith({ studio, ws, owner, all: allAtFirst, onClose }: { studio: StudioBrand; ws: Wholesale; owner: string; all: boolean; onClose: () => void }) {
  const [draft, setDraft] = useState<Draft>({ lg: ws.lg, ic: ws.ic, lsz: ws.lsz });
  const [all, setAll] = useState(allAtFirst);
  const { upload, busy, error } = useUpload(studio, ws, (a) => setDraft((d) => ({ ...d, lg: a.id })));
  const box = useRef<HTMLDivElement>(null);
  const put = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const picked = ws.asset(draft.lg);
  const tiles = shownAssets(ws.assets, draft.lg, all);

  useEffect(() => {
    // Focus starts on the logo in use (the design's), and Escape closes.
    (box.current?.querySelector<HTMLElement>('[data-on]') ?? box.current?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  const apply = () => {
    ws.update({ lg: draft.lg, ic: draft.ic, lsz: draft.lsz, mock: true });
    favToast('Mockups updated');
    onClose();
  };
  return (
    <>
      <div className={m.backdrop} aria-hidden onClick={onClose} />
      <div ref={box} className={m.pop} role="dialog" aria-modal="true" aria-labelledby="mw-title">
        <div className={m.head}>
          <span>
            <b id="mw-title">Mockup with</b>
            <span>{owner} · approved brand assets</span>
          </span>
          <button type="button" className={m.x} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className={m.body}>
          <div className={m.label}>
            Logo
            <span>
              <label className={m.link}>
                {busy ? 'Adding…' : 'Upload New'}
                <input type="file" accept={ACCEPT} hidden disabled={busy} onChange={upload} />
              </label>
              {ws.assets.length > FIRST && (
                <button type="button" className={m.link} onClick={() => setAll(!all)}>
                  {all ? 'Show Fewer' : `All ${ws.assets.length} Assets`}
                </button>
              )}
            </span>
          </div>
          <div className={m.tiles}>
            {tiles.map((a) => (
              <Tile key={a.id} a={a} on={a.id === draft.lg} onPick={() => put({ lg: a.id })} />
            ))}
          </div>
          {error && (
            <p className={m.error} role="alert">
              {error}
            </p>
          )}
          <div className={m.row}>
            <b>Item color</b>
            <span className={m.swatches}>
              {WS_COLORS.map(([c, name]) => (
                <button key={c} type="button" aria-label={name} title={name} aria-pressed={draft.ic === c} style={{ background: c }} onClick={() => put({ ic: c })} />
              ))}
            </span>
          </div>
          <div className={m.row}>
            <b>Logo size</b>
            <span className={m.seg} role="group" aria-label="Logo size">
              {LOGO_SIZES.map(([k, label]) => (
                <button key={k} type="button" aria-pressed={draft.lsz === k} onClick={() => put({ lsz: k })}>
                  {label}
                </button>
              ))}
            </span>
          </div>
        </div>
        <div className={m.foot}>
          <p>{picked && picked.status !== 'ok' ? 'In-review art can be previewed, not ordered yet.' : 'Previews only. You get a proof before anything is made.'}</p>
          <span>
            <button type="button" className={m.light} onClick={onClose}>
              Cancel
            </button>
            <button type="button" className={m.dark} onClick={apply}>
              Apply
            </button>
          </span>
        </div>
      </div>
    </>
  );
}
