'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { availDot, availWord, sizeRange } from '@/content/wsCardWords';
import { aboutWords, planOf } from '@/content/wsArrival';
import { breaksOf, colorFor, money, type WsItem } from '@/content/wholesale';
import { colorName } from '@/content/wsColors';
import { LOCN, SHAPES, photoSpot } from '@/content/wsDrawing';
import { hiddenPriceWords, priceHidden } from '@/content/wsItemFields';
import { useAddStarters, usePartnerSignedIn } from './bag/useAddStarters';
import { useSaveTo } from './favorites/useSaveTo';
import { logoScale, type Wholesale } from './wholesaleStore';
import WsMock from './WsMock';
import { useWsDisplay } from './wsDisplayStore';
import q from './quickLook.module.css';

const VIEWS = 5;
const COLORS = 12;

/**
 * Quick Look (the design's): the item's views with the logo in use, its price breaks, colors, sizes, minimum, decoration
 * and when it ships, without leaving the list. Its full page has the rest. Escape or the backdrop closes it.
 */
export default function QuickLook({ item, href, ws, place = '', onClose }: { item: WsItem; href: string; ws: Wholesale; place?: string; onClose: () => void }) {
  const d = useWsDisplay();
  const views = Object.keys((SHAPES[item.shape] ?? SHAPES.tee).P).slice(0, VIEWS);
  const [view, setView] = useState(views[0] ?? 'front');
  const [color, setColor] = useState(() => colorFor(item, ws.ic));
  const saveTo = useSaveTo(ws, item);
  // The design's qvAdd: the quote button adds the item (its minimum, this color) to Quote requests.
  const add = useAddStarters();
  const priced = usePartnerSignedIn() && item.price > 0 && !priceHidden(item);
  // Escape closes the Save to… drop-down first (read here without re-running the effect, which would move focus).
  const saveOpen = useRef(false);
  useEffect(() => void (saveOpen.current = saveTo.isOpen));
  const close = useRef<HTMLButtonElement>(null);
  const asset = ws.asset(ws.lg);
  const mocked = ws.mock && d.logo;
  // Mockup with › Logo size, as on the cards.
  const size = { tf: { dx: 0, dy: 0, s: logoScale(ws.lsz), r: 0 } };
  const about = aboutWords(planOf(item, place));
  const stock = `${availWord(item)} · ${about ? `arrives in ${about}` : 'date confirmed on quote'}`;
  const dot = availDot(item);
  useEffect(() => {
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && !saveOpen.current && onClose();
    window.addEventListener('keydown', key);
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = was;
    };
  }, [onClose]);
  const counts = [item.colors.length > 1 ? `${item.colors.length} colors` : '', item.sizes.length > 1 ? `${item.sizes.length} sizes` : ''].filter(Boolean).join(' · ');
  const facts: [string, string][] = [
    ['Sizes', sizeRange(item)],
    ['Minimum', `${item.min} ${item.min === 1 ? 'piece' : 'pieces'}`],
    ['Decoration', item.deco.join(', ')],
    ['Arrives', about ? `in ${about}` : 'Date confirmed on quote'],
  ].filter(([, v]) => v) as [string, string][];
  return createPortal(
    <div className={q.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={q.box} role="dialog" aria-modal="true" aria-label={`Quick look: ${item.name}`}>
        <button ref={close} type="button" className={q.close} aria-label="Close" onClick={onClose}>×</button>
        <div className={q.media}>
          <div className={q.stage}>
            {/* A photo fills the stage (as the cards'), a drawing keeps its margin. */}
            <WsMock item={item} loc={view} asset={asset} color={color} show={mocked} design={size} className={photoSpot(item, view) ? q.mockPhoto : q.mock} label={`${item.name}, ${LOCN[view] ?? view}`} cover />
            <span className={q.caption}>{[LOCN[view] ?? view, mocked && asset ? asset.name : ''].filter(Boolean).join(' · ')}</span>
          </div>
          {views.length > 1 && (
            <div className={q.thumbs}>
              {views.map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                  <WsMock item={item} loc={v} asset={asset} color={color} show={mocked} design={size} className={q.thumb} />
                  <span>{LOCN[v] ?? v}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={q.info}>
          <h2 className={q.name}>{item.name}</h2>
          {counts && <p className={q.counts}>{counts}.</p>}
          <span className={q.stock}><i style={{ background: dot }} />{stock}</span>
          {priceHidden(item) ? (
            <p className={q.hidden}><strong>{hiddenPriceWords(item)[0]}</strong> Pricing for this item is quoted for your order.</p>
          ) : (
            <table className={q.breaks}>
              <thead>
                <tr><th>Quantity</th><th>Price / each</th></tr>
              </thead>
              <tbody>
                {breaksOf(item).map(([n, f]) => (
                  <tr key={n}><td>{n}+ {n === 1 ? 'piece' : 'pieces'}</td><td>{money(item.price * f)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {item.colors.length > 0 && (
            <div className={q.colors}>
              <span className={q.label}>Color</span>
              <span className={q.swatches}>
                {item.colors.slice(0, COLORS).map((c) => (
                  <button key={c} type="button" aria-label={colorName(c)} aria-pressed={color === c} style={{ background: c }} onClick={() => setColor(c)} />
                ))}
                <span>Mockup color: {colorName(color)}</span>
              </span>
            </div>
          )}
          <dl className={q.facts}>
            {facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <button type="button" className={q.save} aria-pressed={ws.isFav(item.id)} aria-expanded={saveTo.isOpen} onClick={saveTo.open}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill={ws.isFav(item.id) ? '#B03A2E' : 'none'} stroke={ws.isFav(item.id) ? '#B03A2E' : '#111'} strokeWidth="2" aria-hidden><path d="M12 21 3.5 12.7A5 5 0 0 1 12 6a5 5 0 0 1 8.5 6.7z" /></svg>
            {ws.isFav(item.id) ? 'Saved to a List' : 'Save to a List'}
          </button>
          <span className={q.btns}>
            <Link href={href} className={q.dark} onClick={onClose}>View Full Details</Link>
            <button type="button" className={q.light} disabled={add.busy} onClick={() => void add.one(item, color).then((ok) => ok && onClose())}>
              {add.busy ? 'Adding…' : priced ? 'Add to Quote' : 'Request a Quote'}
            </button>
          </span>
          {add.note && <p className={q.note} role="alert">{add.note}</p>}
        </div>
      </div>
      {saveTo.node}
    </div>,
    document.body,
  );
}
