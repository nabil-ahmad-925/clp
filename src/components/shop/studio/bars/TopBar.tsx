'use client';

import { useEffect, useRef, useState } from 'react';
import { money } from '@/content/wholesale';
import Icon from '../Icon';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import type { Price } from '../engine/price';
import { ago } from '../panels/MyDesigns';
import type { Mode } from '../useStudioState';

/**
 * The top bar (the design's d3Top): the item, Undo and Redo, Design · Preview · Print Files, whether it's saved (the
 * time moves on by itself), Share, Use This Design, Add to Order with its menu (Add to Order, Request a Quote, Get
 * Design Help, Use This Design, Save to My Designs, Share This Design) and Close (the draft is kept).
 */
export type Go = 'order' | 'quote' | 'use';
const MODES: [Mode, string][] = [
  ['design', 'Design'],
  ['preview', 'Preview'],
  ['files', 'Print Files'],
];

/** Re-renders every half minute, so "Saved · just now" becomes "Saved · 1 min ago". */
function useTick(ms: number) {
  const [, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((n) => n + 1), ms);
    return () => clearInterval(t);
  }, [ms]);
}

type Props = { c: Ctx; price: Price; saved: number; menu: boolean; setMenu: (o: boolean) => void; go: (p: Go) => void; busy: boolean; help: () => void; save: () => void; share: () => void; close: () => void; preview?: boolean };

function Menu({ c, price, go, help, save, share, pick }: Props & { pick: (f: () => void) => () => void }) {
  const priced = c.partner && c.item.price > 0;
  const orderLine = priced ? `${price.q} × ${money(price.each)} partner price · goes in your cart` : `${price.q} pieces · goes in your quote requests, priced within 1 business day`;
  const helpLine = price.help.length ? `Added · ${money(price.helpTotal)} one-time. Change or remove it.` : 'Logo cleanup or design help from our art team, one-time';
  const item = (title: string, line: string, f: () => void) => (
    <button type="button" role="menuitem" onClick={pick(f)}>
      {title}
      <span>{line}</span>
    </button>
  );
  return (
    <div className={cx('d3menu')} role="menu">
      {item('Add to Order', orderLine, () => go('order'))}
      {item('Request a Quote', 'Send this design to CLP. We reply within 1 business day.', () => go('quote'))}
      {item('Get Design Help', helpLine, help)}
      {item('Use This Design', 'Return to the product page with this design, then choose sizes', () => go('use'))}
      <hr />
      {item('Save to My Designs', 'Name it so your team can find it. Drafts save automatically.', save)}
      {item('Share This Design', 'Copy the link or invite teammates to view, comment or edit', share)}
    </div>
  );
}

export default function TopBar(p: Props) {
  const { c, saved, menu, setMenu, go, busy, share, close } = p;
  const { st } = c;
  const box = useRef<HTMLSpanElement>(null);
  useTick(30_000);
  useEffect(() => {
    if (!menu) return;
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setMenu(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', key);
    return () => (document.removeEventListener('pointerdown', out), document.removeEventListener('keydown', key));
  }, [menu, setMenu]);
  const pick = (f: () => void) => () => (setMenu(false), f());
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
      <span className={cx('d3saved', (!saved || p.preview) && 'off')} title={p.preview ? 'A preview keeps nothing' : c.partner ? 'Your design saves to My designs as you work' : 'Your design saves in this browser as you work'}>
        <i />
        <span>{p.preview ? 'Preview · not saved' : saved ? `Saved · ${ago(saved)}` : 'Autosave on'}</span>
      </span>
      <button type="button" className={cx('d2bt2 d3shb')} onClick={share}>
        <Icon k="share" />
        Share
      </button>
      <button type="button" className={cx('d2bt2')} onClick={() => go('use')} title="Return to the product page with this design">
        Use This Design
      </button>
      <span className={cx('d3pri')} ref={box}>
        <button type="button" className={cx('d2bt2 k')} disabled={busy} onClick={() => go('order')}>
          {busy ? 'Adding…' : 'Add to Order'}
        </button>
        <button type="button" className={cx('d2bt2 k d3car')} aria-label="More ways to finish: quote, design help, use on product page, save, share" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <Icon k="chev" />
        </button>
        {menu && <Menu {...p} pick={pick} />}
      </span>
      <button type="button" className={cx('d2ib d3x')} onClick={close} aria-label={p.preview ? 'Close preview' : 'Close · your draft is kept'} title={p.preview ? 'Close preview' : 'Close · your draft is kept'}>
        <Icon k="x" s={18} />
      </button>
    </>
  );
}
