'use client';

import { useCallback, useState } from 'react';
import { ASSET_STATUS, WS_COLORS, WS_KIT_OWNER } from '@/content/wholesale';
import type { StudioBrand } from '../useStudio';
import { AssetMark } from '../WsMock';
import type { Wholesale } from '../wholesaleStore';
import MockupWith from './MockupWith';
import m from './mockup.module.css';

/**
 * The Mockup with bar above the catalog (the design's grouped bar): the logo every card uses, four more to switch to,
 * All N Assets, then the item colour and Show Mockups kept together on the right. The logo button and All N Assets
 * open the Mockup with modal (all logos from All N Assets).
 */
export default function MockupBar({ studio, ws }: { studio: StudioBrand; ws: Wholesale }) {
  const [open, setOpen] = useState<'' | 'four' | 'all'>('');
  // One close for the modal's whole life (its Escape listener and first focus are set once).
  const close = useCallback(() => setOpen(''), []);
  const sel = ws.asset(ws.lg) ?? ws.assets[0];
  const quick = ws.assets.filter((a) => a.id !== sel?.id).slice(0, 4);
  const owner = studio.partner && studio.name ? studio.name : WS_KIT_OWNER;
  return (
    <div className={m.bar}>
      <span className={m.for}>
        <b>MOCKUP WITH</b>
        <span>{owner}</span>
      </span>
      <button type="button" className={m.sel} aria-haspopup="dialog" aria-expanded={Boolean(open)} aria-label="Choose artwork" onClick={() => setOpen('four')}>
        <AssetMark a={sel} size={40} />
        <span className={m.selText}>
          <b>{sel?.name}</b>
          {sel && <span className={m.ok} data-wait={sel.status !== 'ok' || undefined}>{sel.status === 'ok' ? '✓ Approved' : ASSET_STATUS[sel.status][0]}</span>}
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <span className={m.dots}>
        {quick.map((a) => (
          <button key={a.id} type="button" aria-label={a.name} title={a.name} onClick={() => ws.update({ lg: a.id, mock: true })}>
            <AssetMark a={a} size={32} />
          </button>
        ))}
      </span>
      <button type="button" className={m.chip} aria-haspopup="dialog" onClick={() => setOpen('all')}>
        All {ws.assets.length} Assets
      </button>
      <span className={m.spacer} />
      <span className={m.group}>
        <span className={m.colors}>
          <b>Item color</b>
          <span className={m.swatches}>
            {WS_COLORS.map(([c, name]) => (
              <button key={c} type="button" aria-label={name} title={name} aria-pressed={ws.ic === c} style={{ background: c }} onClick={() => ws.update({ ic: c })} />
            ))}
          </span>
        </span>
        <button type="button" className={m.toggle} aria-pressed={ws.mock} onClick={() => ws.update({ mock: !ws.mock })}>
          <i aria-hidden />
          Show Mockups
        </button>
      </span>
      {open && <MockupWith studio={studio} ws={ws} owner={owner} all={open === 'all'} onClose={close} />}
    </div>
  );
}
