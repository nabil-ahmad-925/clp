'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shopHref } from '@/content/storefront';
import type { Wholesale } from '../wholesaleStore';
import { favToast } from './favToast';
import s from './favorites.module.css';

/**
 * Save to… (the design's fvPopHtml, fvPlace, fvOpen, fvClosePop): a drop-down under the heart (or the item page's Save),
 * its right edge on the button's, above it when there's no room below. Each list with its tick and how many it holds;
 * a tick saves or removes at once. + New List names one (the item goes in it). Done, ×, Escape or a click outside
 * closes it and says what changed ("Saved to …" with View, or "Removed from …").
 */
const W = 300;
type Props = { id: string; name: string; ws: Wholesale; anchor: HTMLElement; onClosed: () => void; bindClose: (fn: () => void) => void };

function place(pop: HTMLElement, anchor: HTMLElement) {
  const R = anchor.getBoundingClientRect();
  const H = pop.offsetHeight;
  const x = Math.min(Math.max(12, R.right - W), window.innerWidth - W - 12);
  let y = R.bottom + 8;
  if (y + H > window.innerHeight - 12) y = Math.max(12, R.top - H - 8);
  pop.style.left = `${Math.max(12, x)}px`;
  pop.style.top = `${y}px`;
}

export default function SaveTo({ id, name, ws, anchor, onClosed, bindClose }: Props) {
  const pop = useRef<HTMLDivElement>(null);
  const [start] = useState(() => ws.folders.filter((f) => (ws.favs[id] ?? []).includes(f.id)).map((f) => f.id));
  const [adding, setAdding] = useState(false);
  const [typed, setTyped] = useState('');
  const mine = ws.favs[id] ?? [];
  const count = (fid: string) => Object.values(ws.favs).filter((l) => l.includes(fid)).length;
  const close = useCallback(() => {
    const now = ws.folders.filter((f) => (ws.favs[id] ?? []).includes(f.id));
    const added = now.filter((f) => !start.includes(f.id));
    const removed = ws.folders.filter((f) => start.includes(f.id) && !now.some((x) => x.id === f.id));
    if (added.length) favToast(`Saved to ${added.map((f) => f.name).join(', ')}`, shopHref({ view: 'bulk', favs: '1', fsel: added[0].id }));
    else if (removed.length) favToast(now.length ? `Removed from ${removed.map((f) => f.name).join(', ')}` : 'Removed from your lists');
    onClosed();
  }, [ws.folders, ws.favs, id, start, onClosed]);
  useEffect(() => bindClose(close), [bindClose, close]);
  // Placed under its button, and kept there as the page scrolls or resizes.
  useLayoutEffect(() => {
    const p = pop.current;
    if (!p) return;
    place(p, anchor);
    const again = () => place(p, anchor);
    window.addEventListener('resize', again);
    window.addEventListener('scroll', again, true);
    return () => (window.removeEventListener('resize', again), window.removeEventListener('scroll', again, true));
  }, [anchor, adding, ws.folders.length]);
  useEffect(() => pop.current?.querySelector<HTMLElement>('input')?.focus(), []);
  useEffect(() => {
    const out = (e: MouseEvent) => {
      const t = e.target as Node;
      if (pop.current?.contains(t) || anchor.contains(t)) return;
      close();
    };
    // Escape closes this first (a Quick Look under it stays open).
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), close());
    document.addEventListener('mousedown', out, true);
    document.addEventListener('keydown', esc, true);
    return () => (document.removeEventListener('mousedown', out, true), document.removeEventListener('keydown', esc, true));
  }, [anchor, close]);
  const toggle = (fid: string, on: boolean) =>
    ws.update((st) => {
      const had = st.favs[id] ?? [];
      return { favs: { ...st.favs, [id]: on ? [...new Set([...had, fid])] : had.filter((x) => x !== fid) } };
    });
  const create = () => {
    const n = typed.trim().slice(0, 40);
    if (!n) return pop.current?.querySelector<HTMLInputElement>('form input')?.focus();
    if (ws.folders.some((f) => f.name.toLowerCase() === n.toLowerCase())) return favToast(`You already have a list called ${n}`);
    const fid = `f${Date.now().toString(36)}`;
    ws.update((st) => ({ folders: [...st.folders, { id: fid, name: n }], favs: { ...st.favs, [id]: [...(st.favs[id] ?? []), fid] } }));
    setTyped('');
    setAdding(false);
  };
  return createPortal(
    <div ref={pop} className={s.pop} role="dialog" aria-modal="false" aria-label={`Save ${name} to a list`} style={{ left: -9999, top: 0 }}>
      <div className={s.h}>
        <b>Save to…</b>
        <button type="button" aria-label="Close" onClick={close}>
          ×
        </button>
      </div>
      <div className={s.l}>
        {ws.folders.map((f) => (
          <label key={f.id}>
            <input type="checkbox" checked={mine.includes(f.id)} onChange={(e) => toggle(f.id, e.target.checked)} />
            <span>{f.name}</span>
            <small>{count(f.id)}</small>
          </label>
        ))}
      </div>
      <div className={s.n}>
        {adding ? (
          <form onSubmit={(e) => (e.preventDefault(), create())}>
            <input value={typed} placeholder="List name, e.g. Tournament" maxLength={40} aria-label="New list name" autoFocus onChange={(e) => setTyped(e.target.value)} />
            <button type="submit">Create</button>
          </form>
        ) : (
          <button type="button" onClick={() => setAdding(true)}>
            + New List
          </button>
        )}
      </div>
      <div className={s.f}>
        <button type="button" onClick={close}>
          Done
        </button>
      </div>
    </div>,
    document.body,
  );
}
