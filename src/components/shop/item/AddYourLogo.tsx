'use client';

import { useState, type ChangeEvent, type DragEvent } from 'react';
import { LOCN, money, type WsAsset, type WsItem } from '@/content/wholesale';
import { ACCEPT, AssetChip, AssetStatus, useUpload } from '../BrandAssets';
import type { StudioBrand } from '../useStudio';
import type { Wholesale } from '../wholesaleStore';
import { LOGO_COLORS, LOGO_SIZES, TF0, spotSummary, usedLocs, type WsDesign } from '../wsDesign';
import l from './logo.module.css';

/** Each print spot past the first adds about this much to the price per piece (the item page's price rule). */
const EXTRA_SPOT = 0.12;
/** Methods that print full color (any logo as it is): the others can print it in one color. */
const FULL_COLOR = /sublimat|full-color|dtf|heat transfer|digital|direct to garment|dtg/i;

/**
 * Step 2 of the product page, Add Your Logo (the design's): the print spots (the first one used is included, each
 * other adds to the price), the picked spot's logo size and, for methods that don't print full color, one color, the
 * logos to choose from, Upload a New Logo (picked or dropped) with what we can tell about the file, and the full studio.
 */
export default function AddYourLogo({
  item,
  locs,
  loc,
  onLoc,
  design,
  change,
  ws,
  studio,
  onStudio,
  showPrice,
}: {
  item: WsItem;
  locs: string[];
  loc: string;
  onLoc: (loc: string) => void;
  design: WsDesign;
  change: (patch: Partial<WsDesign>) => void;
  ws: Wholesale;
  studio: StudioBrand;
  onStudio: (tool: string) => void;
  showPrice: boolean;
}) {
  const [drag, setDrag] = useState(false);
  const [typeError, setTypeError] = useState('');
  const put = (a: WsAsset) => change({ art: { ...design.art, [loc]: a.id } });
  const { upload, uploadFile, busy, error } = useUpload(studio, ws, put);
  const used = usedLocs(item, design);
  const first = used[0] ?? locs[0];
  const extra = money(item.price * EXTRA_SPOT);
  const cur = design.art[loc] ? ws.asset(design.art[loc]) : undefined;
  const scale = design.tf[loc]?.s ?? 100;
  const method = item.deco[0] ?? '';
  const oneColor = Boolean(method) && !FULL_COLOR.test(method);
  const lcol = design.lcol?.[loc] ?? '';
  const chips = [...ws.assets.filter((a) => a.id === design.art[loc]), ...ws.assets.filter((a) => a.id !== design.art[loc]).slice(0, design.art[loc] ? 1 : 2)];

  const drop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!ACCEPT.split(',').includes(file.type)) return setTypeError(`“${file.name}” isn’t a PNG, JPG, WebP or SVG. Save it as one of those and drop it again.`);
    setTypeError('');
    void uploadFile(file);
  };
  // Browsing checks the type the same way (the file picker's filter can be switched to All Files).
  const browse = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && !ACCEPT.split(',').includes(file.type)) {
      e.target.value = '';
      return setTypeError(`“${file.name}” isn’t a PNG, JPG, WebP or SVG. Save it as one of those and pick it again.`);
    }
    setTypeError('');
    void upload(e);
  };
  const priceOf = (s: string) => (!showPrice ? '' : s === first ? 'Included' : used.includes(s) ? `+${extra}/ea` : `Add for +${extra}/ea`);

  return (
    // A block of its own: the design spaces these pieces with their margins, not the step's gap.
    <div className={l.wrap}>
      <p className={l.intro}>Pick a logo, tap where it goes on the photo, then choose a size. Takes under a minute.</p>
      <div className={l.spots} role="group" aria-label="Print spots">
        {locs.map((s) => {
          const has = spotSummary(design, s, ws.asset, '');
          return (
            <button key={s} type="button" aria-pressed={s === loc} onClick={() => onLoc(s)}>
              <b>{LOCN[s]}</b>
              <span data-has={Boolean(has)}>{has || 'Nothing yet'}</span>
              {priceOf(s) && <span className={l.price} data-inc={s === first}>{priceOf(s)}</span>}
            </button>
          );
        })}
      </div>

      {cur && (
        <div className={l.options} aria-label={`Options for ${LOCN[loc]}`}>
          <b>Size on {LOCN[loc].toLowerCase()}</b>
          <span className={l.seg} role="radiogroup" aria-label="Logo size">
            {LOGO_SIZES.map(([name, s]) => (
              <button key={name} type="button" role="radio" aria-checked={scale === s} onClick={() => change({ tf: { ...design.tf, [loc]: { ...TF0, ...design.tf[loc], s } } })}>
                {name}
              </button>
            ))}
          </span>
          {oneColor && (
            <>
              <b>Logo color</b>
              <span className={l.colors} role="radiogroup" aria-label="Logo color">
                {[['', 'As Uploaded'] as [string, string], ...LOGO_COLORS].map(([c, name]) => (
                  <button key={name} type="button" role="radio" aria-checked={lcol === c} onClick={() => change({ lcol: { ...design.lcol, [loc]: c } })}>
                    <i style={{ background: c || 'conic-gradient(#B0262C, #C9A24B, #1E7A45, #24479E, #B0262C)' }} />
                    {name}
                  </button>
                ))}
              </span>
              <p className={l.note}>White, black or gold prints as one color in {method.toLowerCase()}: the cleanest look and the lowest setup cost.</p>
            </>
          )}
        </div>
      )}

      <div className={l.chips}>
        <button type="button" className={l.none} aria-pressed={!design.art[loc]} onClick={() => change({ art: { ...design.art, [loc]: '' } })}>
          None
        </button>
        {chips.map((a) => (
          <AssetChip key={a.id} a={a} size={40} on={design.art[loc] === a.id} onPick={() => put(a)} />
        ))}
      </div>
      <button type="button" className={l.all} onClick={() => onStudio('brand')}>
        All {ws.assets.length} Assets →
      </button>

      <label
        className={l.drop}
        data-drag={drag}
        onDragEnter={(e) => (e.preventDefault(), setDrag(true))}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDrag(false)}
        onDrop={drop}
      >
        <input type="file" accept={ACCEPT} hidden disabled={busy} onChange={browse} />
        <span className={l.dropIcon} aria-hidden>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V5M7 10l5-5 5 5M5 19h14" />
          </svg>
        </span>
        <span>
          <b>{busy ? 'Adding Your Logo…' : 'Upload a New Logo'}</b>
          <span>Drag a file here or click to browse. PNG, JPG, WebP or SVG.</span>
        </span>
      </label>
      {(typeError || error) && (
        <span className={l.error} role="alert">
          {typeError || error}
        </span>
      )}
      {cur?.kind === 'img' && <FileCheck a={cur} />}

      {/* The full studio is for approved partners (and CLP) only: guests and members don't see it. */}
      {studio.partner && (
        <div className={l.more}>
          <span>
            <strong>Need more?</strong>
            <span>Text, graphics, names and numbers in the full design studio.</span>
          </span>
          <button type="button" onClick={() => onStudio('edit')}>
            Design in Studio
          </button>
        </div>
      )}
    </div>
  );
}

/** What we know about an uploaded logo: vector or how wide it is, and where its approval stands. */
function FileCheck({ a }: { a: WsAsset }) {
  return (
    <div className={l.check}>
      <span className={l.checkArt}>
        {/* eslint-disable-next-line @next/next/no-img-element -- their own upload, shown as it is. */}
        {a.src && <img src={a.src} alt={`Preview of ${a.name}`} />}
      </span>
      <span className={l.checkText}>
        <b>{a.name}</b>
        <span>{a.vector ? 'Vector · prints sharp at any size' : a.px ? `${a.px} px wide · our art team checks print quality on your proof` : 'Our art team checks print quality on your proof'}</span>
        <AssetStatus status={a.status} />
      </span>
    </div>
  );
}
