'use client';

import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { colorFor, firstLoc, stockOf, tagOf, type WsItem } from '@/content/wholesale';
import { logoScale, type Wholesale } from './wholesaleStore';
import WsMock, { mockBacking } from './WsMock';
import { CardPhotos } from './WsPhotos';
import { CardPrice } from './WsPrice';
import { useWsDisplay } from './wsDisplayStore';
import { CONDITION_WORDS } from '@/content/wsItemFields';
import { photoSpot } from '@/content/wsDrawing';
import { availWord, sourceLine } from '@/content/wsCardWords';
import { arrivalLine } from '@/content/wsArrival';
import { useSaveTo } from './favorites/useSaveTo';
import QuickLook from './QuickLook';
import CardAltColor, { nextColor } from './CardAltColor';
import { hoverPhoto } from '@/content/wsTaxonomy';
import c from './wsCard.module.css';
import w from './wholesale.module.css';

const Heart = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={on ? '#B03A2E' : 'none'} stroke={on ? '#B03A2E' : '#111111'} strokeWidth="2" strokeLinejoin="round" aria-hidden>
    <path d="M12 21 3.5 12.7A5 5 0 0 1 12 6a5 5 0 0 1 8.5 6.7z" />
  </svg>
);

/**
 * A catalog item as the Wholesale board's card (the Nov 24 design): its mockup in the item colour with the logo in use
 * (unless mockups are off), its tag, who it comes from, name, minimum, decoration and stock, when it ships, its price
 * from and colors, and View Item. Hovering it shows the item in its next color (CardAltColor) and offers Quick Look. The heart opens Save to… (its lists). As a list row
 * it ends with the price, the heart and Customize. Brands › Shop Display decides which of these show.
 */
export default function WholesaleCard({ item, href, ws, list = false, place = '' }: { item: WsItem; href: string; ws: Wholesale; list?: boolean; /** Where it ships (the search's place): the arrival line reads its ZIP or state. */ place?: string }) {
  const [looking, setLooking] = useState(false);
  const d = useWsDisplay();
  const mocked = ws.mock && d.logo;
  const white = d.tile === 'white';
  const tile = white ? ({ '--ws-tile': '#ffffff' } as CSSProperties) : undefined;
  const [tag, direct] = tagOf(item);
  const [stock, dot] = stockOf(item);
  const fav = ws.isFav(item.id);
  // The heart's Save to… drop-down (favorites/SaveTo.tsx).
  const saveTo = useSaveTo(ws, item);
  // Mockup with › Logo size scales the logo on every card.
  const mock = <WsMock item={item} loc={firstLoc(item)} asset={ws.asset(ws.lg)} color={colorFor(item, ws.ic)} show={mocked} design={{ tf: { dx: 0, dy: 0, s: logoScale(ws.lsz), r: 0 } }} className={w.cardSvgFull} />;
  const heart = (
    <button type="button" className={list ? w.heartRow : c.heart} aria-label={`Save ${item.name} to a list`} aria-pressed={fav} aria-expanded={saveTo.isOpen} onClick={saveTo.open}>
      <Heart on={fav} />
    </button>
  );
  const info = (
    <>
      <span className={w.cardInfo}>{[item.condition ? CONDITION_WORDS[item.condition] : '', ...(d.min ? [`Min ${item.min}`, item.deco[0]] : [])].filter(Boolean).join(' · ')}</span>
      {d.stock && (
        <span className={w.stock}>
          <span style={{ background: dot }} />
          {stock}
        </span>
      )}
    </>
  );
  const price = d.price ? <CardPrice item={item} /> : null;
  const modal = saveTo.node;
  if (list) {
    return (
      <div className={w.row}>
        <Link href={href} className={w.rowMock} aria-label={`Open ${item.name}`}>
          <span className={w.cardMockSm} data-white={white} style={tile}>
            {mock}
          </span>
        </Link>
        <Link href={href} className={w.rowBody}>
          {d.tag && <span className={w.rowTag}>{tag}</span>}
          <strong className={w.cardName}>{item.name}</strong>
          {info}
        </Link>
        <span className={w.rowEnd}>
          {price}
          {heart}
          <Link href={href} className={w.customize}>
            Customize
          </Link>
        </span>
        {modal}
      </div>
    );
  }
  const when = arrivalLine(item, place);
  const facts = [item.condition ? CONDITION_WORDS[item.condition] : '', ...(d.min ? [`Min ${item.min}`, item.deco[0]] : []), d.stock ? availWord(item) : ''].filter(Boolean).join(' · ');
  const backing = mockBacking(item, colorFor(item, ws.ic));
  // Shown as its photo (not the drawing): the photo fills the picture area instead of a small square in the middle.
  const full = Boolean(photoSpot(item, firstLoc(item)));
  const cardMock = full ? <WsMock item={item} loc={firstLoc(item)} asset={ws.asset(ws.lg)} color={colorFor(item, ws.ic)} show={mocked} design={{ tf: { dx: 0, dy: 0, s: logoScale(ws.lsz), r: 0 } }} className={w.cardSvgFull} cover /> : mock;
  // Hover: the next color (unless CLP set its own hover photo, which CardPhotos shows).
  const alt = hoverPhoto(item, d) ? '' : nextColor(item, colorFor(item, ws.ic));
  const altMock = alt ? <WsMock item={item} loc={firstLoc(item)} asset={ws.asset(ws.lg)} color={alt} show={mocked} design={{ tf: { dx: 0, dy: 0, s: logoScale(ws.lsz), r: 0 } }} className={w.cardSvgFull} cover={full} /> : null;
  return (
    <div className={c.wrap}>
      <Link href={href} className={c.card}>
        <span className={c.img} data-white={white} style={{ ...tile, ...(backing ? { background: backing } : {}) }}>
          <span className={full ? `${c.art} ${c.full}` : c.art}>{cardMock}</span>
          <CardPhotos item={item} plain={!mocked} />
          <CardAltColor item={item} alt={alt} photo={full || (!mocked && Boolean(item.photoRoles?.small))} mock={altMock} full={full} backing={mockBacking(item, alt) ?? 'var(--ws-tile, #f4f3f0)'} />
          {d.tag && (
            <span className={c.tag} data-direct={direct} title={tag}>
              {tag}
            </span>
          )}
        </span>
        <span className={c.body}>
          <span className={c.kicker}>{sourceLine(item)}</span>
          <strong className={c.name}>{item.name}</strong>
          {facts && <span className={c.facts}>{facts}</span>}
          {d.stock && when && <span className={c.when}>{when}</span>}
          <span className={c.priceRow}>
            {price}
            {item.colors.length > 0 && (
              <span className={c.dots} aria-label={`${item.colors.length} ${item.colors.length === 1 ? 'color' : 'colors'}`}>
                {item.colors.slice(0, DOTS).map((x) => (
                  <i key={x} style={{ background: x }} />
                ))}
                {item.colors.length > DOTS && <span>+{item.colors.length - DOTS}</span>}
              </span>
            )}
          </span>
          <span className={c.view}>View Item</span>
        </span>
      </Link>
      <span className={c.lookLayer}>
        <button type="button" className={c.look} onClick={() => setLooking(true)}>
          Quick Look
        </button>
      </span>
      {heart}
      {modal}
      {looking && <QuickLook item={item} href={href} ws={ws} place={place} onClose={() => setLooking(false)} />}
    </div>
  );
}
const DOTS = 4;

/** The board's dark card at the end of the catalog: anything we don't list, made from scratch. */
export function CustomCard({ href, list = false }: { href: string; list?: boolean }) {
  return (
    <Link href={href} className={list ? w.customRow : w.customCard}>
      <span className={w.customText}>
        <span className={w.customKicker}>CAN’T FIND IT?</span>
        <span className={w.customTitle}>Tell us what you need</span>
        <span className={w.customLine}>Send a photo, how many and when. We’ll find it through our makers and suppliers.</span>
      </span>
      <span className={w.customBtn}>Start a Request →</span>
    </Link>
  );
}
