'use client';

import { useEffect, useRef } from 'react';
import { money } from '@/content/wholesale';
import Icon from '../Icon';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import type { Price } from '../engine/price';
import { ago } from '../panels/MyDesigns';
import type { Mode } from '../useStudioState';

/**
 * The top bar (the design's d3Top): the item, Undo and Redo, Design · Preview · Print Files, whether it's saved,
 * Use This Design, Request a Quote with its menu (Get Design Help, Use This Design, Save to My Designs) and Close
 * (the draft is kept).
 */
export type Go = 'quote' | 'use';
const MODES: [Mode, string][] = [
  ['design', 'Design'],
  ['preview', 'Preview'],
  ['files', 'Print Files'],
];

export default function TopBar({ c, price, saved, menu, setMenu, go, help, save, close }: { c: Ctx; price: Price; saved: number; menu: boolean; setMenu: (o: boolean) => void; go: (p: Go) => void; help: () => void; save: () => void; close: () => void }) {
  const { st } = c;
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!menu) return;
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, [menu, setMenu]);
  const pick = (f: () => void) => () => (setMenu(false), f());
  const helpLine = price.help.length ? `Added · ${money(price.helpTotal)} one-time. Change or remove it.` : 'Logo cleanup or design help from our art team, one-time';
  return (
    <>
      <span className={cx('t')}>
        <small>DESIGN STUDIO</small>
        <b title={c.item.name}>{c.item.name}</b>
      </span>
      <button type="button" className={cx('d2ib')} disabled={!st.canUndo} onClick={st.undo} aria-label="Undo" title="Undo (Ctrl+Z)">
        <Icon k="undo" s={18} />
      </button>
      <button type="button" className={cx('d2ib')} disabled={!st.canRedo} onClick={st.redo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)">
        <Icon k="redo" s={18} />
      </button>
      <span className={cx('d2seg')}>
        {MODES.map(([k, n]) => (
          <button key={k} type="button" className={cx(st.s.mode === k && 'on')} aria-pressed={st.s.mode === k} onClick={() => st.set({ mode: k, sel: null })}>
            {n}
          </button>
        ))}
      </span>
      <span className={cx('d3saved', !saved && 'off')} title={c.partner ? 'Your design saves to My designs as you work' : 'Your design saves in this browser as you work'}>
        <i />
        <span>{saved ? `Saved · ${ago(saved)}` : 'Autosave on'}</span>
      </span>
      <button type="button" className={cx('d2bt2')} onClick={() => go('use')} title="Return to the product page with this design">
        Use This Design
      </button>
      <span className={cx('d3pri')} ref={box}>
        <button type="button" className={cx('d2bt2 k')} onClick={() => go('quote')}>
          Request a Quote
        </button>
        <button type="button" className={cx('d2bt2 k d3car')} aria-label="More ways to finish: design help, use on product page, save" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <Icon k="chev" />
        </button>
        {menu && (
          <div className={cx('d3menu')} role="menu">
            <button type="button" role="menuitem" onClick={pick(help)}>
              Get Design Help
              <span>{helpLine}</span>
            </button>
            <button type="button" role="menuitem" onClick={pick(() => go('use'))}>
              Use This Design
              <span>Return to the product page with this design, then choose sizes</span>
            </button>
            <hr />
            <button type="button" role="menuitem" onClick={pick(save)}>
              Save to My Designs
              <span>Name it so your team can find it. Drafts save automatically.</span>
            </button>
          </div>
        )}
      </span>
      <button type="button" className={cx('d2ib d3x')} onClick={close} aria-label="Close · your draft is kept" title="Close · your draft is kept">
        <Icon k="x" s={18} />
      </button>
    </>
  );
}
