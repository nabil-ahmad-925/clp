'use client';

import { useState, type ReactNode, type RefObject } from 'react';
import { LOCN, type WsAsset, type WsItem } from '@/content/wholesale';
import { drawnSpot, photoSpot } from '@/content/wsDrawing';
import { altOf } from '@/content/wsItemFields';
import { colorPhotoOf } from '@/content/wsStock';
import { photosFor } from '../WsPhotos';
import WsMock, { AssetMark, type SpotDesign } from '../WsMock';
import g from './gallery.module.css';

/** A print spot on the back of the item (the gallery's Back side), else the front. */
export const backSide = (loc: string) => /back|rear/i.test(loc);

type View = { key: string; label: string; side: 0 | 1; zoom?: number; color?: string; photo?: number };

/** The gallery's pictures: each side, a close-up, the second color, then CLP's photos. */
function viewsOf(item: WsItem, locs: string[], color: string, colors: string[]): View[] {
  const out: View[] = [{ key: 'front', label: 'Front', side: 0 }];
  if (locs.some(backSide)) out.push({ key: 'back', label: 'Back', side: 1 });
  out.push({ key: 'close', label: 'Close-up', side: 0, zoom: 1.6 });
  const second = colors.find((c) => c.toUpperCase() !== color.toUpperCase());
  if (second) out.push({ key: 'second', label: 'Second color', side: 0, color: second });
  photosFor(item, color).forEach((_, i) => out.push({ key: `photo${i}`, label: `Photo ${i + 1}`, side: 0, photo: i }));
  return out;
}

/**
 * The product page's pictures (the design's): the item with your logo, its print spots on the picture (tap one to put
 * your logo there, "+ Left sleeve" while it's empty), Front and Back, ‹ › through the thumbnails (a close-up, the
 * second color, CLP's photos) and Save. The request's mockups (one a spot in use) are drawn apart from what's on screen.
 */
export default function ItemGallery({
  item,
  locs,
  loc,
  onLoc,
  color,
  colors,
  show,
  asset,
  spot,
  mockRef,
  used,
  save,
}: {
  item: WsItem;
  locs: string[];
  loc: string;
  onLoc: (loc: string) => void;
  color: string;
  /** The item's colours (the second-color view uses the next one). */
  colors: string[];
  show: boolean;
  /** The artwork on a spot. */
  asset: (loc: string) => WsAsset | undefined;
  /** How a spot is designed (its size, colour, text, names and numbers). */
  spot: (loc: string) => SpotDesign;
  /** Each spot in use (and the picked one) drawn apart, for the request's pictures: `[data-loc="front"] svg`. */
  mockRef: RefObject<HTMLSpanElement | null>;
  used: string[];
  save: ReactNode;
}) {
  const views = viewsOf(item, locs, color, colors);
  const [key, setKey] = useState('front');
  // Picking a spot on the other side (here or in Add Your Logo) turns the picture to it.
  const [seenLoc, setSeenLoc] = useState(loc);
  if (seenLoc !== loc) {
    setSeenLoc(loc);
    setKey(backSide(loc) && views.some((v) => v.key === 'back') ? 'back' : 'front');
  }
  // Picking a color CLP has a photo of shows that photo (it's first among the photos).
  const [seenColor, setSeenColor] = useState(color);
  if (seenColor !== color) {
    setSeenColor(color);
    if (colorPhotoOf(item, color)) setKey('photo0');
  }
  const at = Math.max(0, views.findIndex((v) => v.key === key));
  const view = views[at];
  const sideLocs = locs.filter((l) => (backSide(l) ? 1 : 0) === view.side);
  // The spot the picture shows: the picked one when it's on this side, else the side's first.
  const shown = sideLocs.includes(loc) ? loc : (sideLocs[0] ?? loc);
  const photo = photoSpot(item, shown);
  // Spots drawn on the same picture as the one shown (a photo shows its own spot only).
  const hot = view.photo === undefined && !view.zoom ? sideLocs.filter((l) => Boolean(photoSpot(item, l)) === Boolean(photo) && (!photo || l === shown)) : [];
  const pic = view.photo === undefined ? null : photosFor(item, color)[view.photo];
  const step = (d: number) => setKey(views[(at + d + views.length) % views.length].key);
  const zoomAt = photo ?? drawnSpot(item.shape, shown);
  return (
    <div className={g.gallery}>
      <div className={g.main}>
        <span className={g.stage} style={view.zoom ? { transform: `scale(${view.zoom})`, transformOrigin: `${zoomAt.x}% ${zoomAt.y}%` } : undefined}>
          <WsMock item={item} loc={shown} asset={asset(shown)} color={view.color ?? color} design={spot(shown)} show={show} className={g.svg} label={`${item.name}, ${view.label}`} />
        </span>
        {pic && (
          // eslint-disable-next-line @next/next/no-img-element -- CLP's own photo of the item (admin upload), shown as it is.
          <img src={pic} alt={altOf(item, pic, view.label.toLowerCase())} className={g.photo} />
        )}
        {hot.length > 0 && (
          <span className={g.spots}>
            {hot.map((l) => {
              const s = photoSpot(item, l) ?? drawnSpot(item.shape, l);
              const a = asset(l);
              const size = s.w * 1.8;
              return (
                <button
                  key={l}
                  type="button"
                  className={g.spot}
                  data-on={l === loc}
                  data-has={Boolean(a)}
                  style={{ left: `${s.x - size / 2}%`, top: `${s.y - size / 2}%`, width: `${size}%`, height: `${size}%` }}
                  aria-label={a ? LOCN[l] : `${LOCN[l]}, add your logo here`}
                  aria-pressed={l === loc}
                  onClick={() => onLoc(l)}
                >
                  {a && l !== shown && show && (
                    <span className={g.mark}>
                      <AssetMark a={a} size={28} />
                    </span>
                  )}
                  <span className={g.tag}>
                    {a ? '' : '+ '}
                    {LOCN[l]}
                  </span>
                </button>
              );
            })}
          </span>
        )}
        {views.some((v) => v.key === 'back') && view.photo === undefined && (
          <span className={g.side} role="group" aria-label="Side">
            {(['front', 'back'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={view.key === k} onClick={() => setKey(k)}>
                {k === 'front' ? 'Front' : 'Back'}
              </button>
            ))}
          </span>
        )}
        {save}
        {views.length > 1 && (
          <>
            <button type="button" className={g.nav} data-dir="prev" aria-label="Previous picture" onClick={() => step(-1)}>
              ‹
            </button>
            <button type="button" className={g.nav} data-dir="next" aria-label="Next picture" onClick={() => step(1)}>
              ›
            </button>
          </>
        )}
      </div>
      <div className={g.thumbs} role="group" aria-label="Pictures">
        {views.map((v) => {
          const l = v.side ? (locs.find(backSide) ?? loc) : locs.includes(loc) && !backSide(loc) ? loc : (locs.find((x) => !backSide(x)) ?? loc);
          const p = v.photo === undefined ? null : photosFor(item, color)[v.photo];
          return (
            <button key={v.key} type="button" aria-pressed={v.key === view.key} aria-label={`${v.label} picture`} onClick={() => setKey(v.key)}>
              <span className={g.thumbArt} style={v.zoom ? { transform: `scale(${v.zoom})` } : undefined}>
                {p ? (
                  // eslint-disable-next-line @next/next/no-img-element -- CLP's own photo of the item, shown as it is.
                  <img src={p} alt="" loading="lazy" />
                ) : (
                  <WsMock item={item} loc={l} asset={asset(l)} color={v.color ?? color} design={spot(l)} show={show} className={g.svg} />
                )}
              </span>
              <span className={g.thumbLabel}>{v.label}</span>
            </button>
          );
        })}
      </div>
      {/* Each spot in use and the picked one, as the request's pictures (never shown). */}
      <span ref={mockRef} className={g.hidden} aria-hidden>
        {[...new Set([loc, ...used])].map((l) => (
          <span key={l} data-loc={l}>
            <WsMock item={item} loc={l} asset={asset(l)} color={color} design={spot(l)} show={show} />
          </span>
        ))}
      </span>
      <span className={g.note}>Mockups are previews. You get a final proof before anything is made.</span>
    </div>
  );
}
