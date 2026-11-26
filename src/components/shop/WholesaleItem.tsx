'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createDesign, sendGuestQuote, uploadGuestImage, type BulkKind, type BulkRequest, type StudioDesign } from '@/content/bulk';
import { uploadImage } from '@/content/partnerSession';
import { ADMIN_URL } from '@/content/partnerPages';
import { shopHref } from '@/content/storefront';
import SendFilesNow from './SendFilesNow';
import {
  APPAREL,
  METALS,
  SHAPES,
  amountOf,
  colorFor,
  colorsOf,
  firstLoc,
  handlerOf,
  money,
  programOf,
  sellInMyStore,
  shareOf,
  type WsProgram,
  type WsShares,
  type WsAsset,
  type WsItem,
} from '@/content/wholesale';
import { mockupPng } from './Mockup';
import { SaveModal } from './WholesaleCard';
import WholesaleStudio from './WholesaleStudio';
import { useDeliveryAddress } from './useDeliveryAddress';
import { guestImage, preloadGuestImage } from './guestUploads';
import { FabricSwatch } from './WsPhotos';
import NotifyBack from './NotifyBack';
import SimilarInStock from './SimilarInStock';
import { ConditionNote } from './WsDetails';
import WsItemPrice from './WsItemPrice';
import WsOptions from './WsOptions';
import WsQuantities from './WsQuantities';
import WsRelated from './WsRelated';
import { availFor } from '@/content/wsStock';
import { aboutWords, isoDay, planOf, zipOf } from '@/content/wsArrival';
import { availDot, availWord, sourceLine } from '@/content/wsCardWords';
import AddYourLogo from './item/AddYourLogo';
import { placementsOf } from './item/placements';
import OrderedBefore from './item/OrderedBefore';
import { useReorder } from './item/useReorder';
import DeliveryDates from './item/DeliveryDates';
import ItemAccordions from './item/ItemAccordions';
import ItemGallery from './item/ItemGallery';
import RosterPaste from './item/RosterPaste';
import { extrasOf, isOff, optionMissing, optionsText, priceHidden, type Answers } from '@/content/wsItemFields';
import { CLIENT_STEPS } from '@/content/requestStatus';
import { imageDataUrl, type StudioBrand } from './useStudio';
import type { Wholesale } from './wholesaleStore';
import { DEFAULT_PLAYERS, designSummary, emptyDesign, locsOf, rosterOf, spotOf, usedLocs, type WsDesign } from './wsDesign';
import w from './wholesale.module.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * An item's page (the Wholesale board's, Nov 24 design): its pictures with the print spots on them (ItemGallery), its
 * price breaks, then item color, Add Your Logo (spots, size, one color, upload, the studio), quantities by size (or a
 * pasted roster) and notes for our designers, a guest's details, Delivery (dates from its lead time against the in-hands
 * date), and a check of what's ready before Place order (approved art, in stock) or Request a quote. Under it, Product
 * details and Sizing, then items teams add and more like it (`all`: the catalog). A request goes to CLP's Wholesale desk
 * with the catalog item, its sizes and quantities, the design and the mockup.
 */
export default function WholesaleItem({
  item,
  all,
  notify,
  suggestAlt = false,
  shares,
  studio,
  ws,
  loc: shipTo,
  onSent,
  onShowRequests,
  reorderId = '',
}: {
  item: WsItem;
  all: WsItem[];
  /** CLP takes "Notify me" on back-ordered items. */
  notify: boolean;
  /** A back-ordered item offers a similar one to order now. */
  suggestAlt?: boolean;
  /** What partners earn per program now (Programs & pricing). */
  shares?: Partial<WsShares>;
  studio: StudioBrand;
  ws: Wholesale;
  loc: string;
  onSent: (r: BulkRequest) => void;
  onShowRequests: () => void;
  /** Opened from an order's Reorder: that order (its id) fills the page in. */
  reorderId?: string;
}) {
  const partner = studio.partner;
  const sh = SHAPES[item.shape];
  const locs = locsOf(item);
  const [loc, setLoc] = useState(firstLoc(item));
  const [rosterOpen, setRosterOpen] = useState(false);
  // A draft saved in the studio (this browser) comes back; else the logo in use on the first spot.
  const [draft] = useState<{ design?: WsDesign; rost?: string; color?: string } | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(`clp-wholesale-draft-${item.id}`) ?? 'null');
    } catch {
      return null;
    }
  });
  const [design, setDesign] = useState<WsDesign>(() => draft?.design ?? emptyDesign(firstLoc(item), ws.lg));
  const [hist, setHist] = useState<WsDesign[]>([]);
  const [fut, setFut] = useState<WsDesign[]>([]);
  const [rost, setRost] = useState(draft?.rost ?? DEFAULT_PLAYERS);
  const [rIdx, setRIdx] = useState(0);
  const [metal, setMetal] = useState(sh.fixed && draft?.color ? draft.color : (sh.fixed ?? ''));
  const [studioOpen, setStudioOpen] = useState<false | string>(false);
  const [typed, setQty] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Answers>({});
  const [notes, setNotes] = useState('');
  // A signed-in CLP member's name and email to start with (a guest types theirs).
  const [contact, setContact] = useState({ name: studio.user?.name ?? '', organization: '', email: studio.user?.email ?? '', inHands: '' });
  // Where it goes: the full address (a signed-in client's saved ones, or a new one), started from the shop's place.
  const delivery = useDeliveryAddress(Boolean(studio.user), shipTo);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<BulkKind | ''>('');
  const [error, setError] = useState('');
  const [inHandsError, setInHandsError] = useState('');
  const [done, setDone] = useState<{ kind: BulkKind; ref: string; r: BulkRequest } | null>(null);
  const mockRef = useRef<HTMLSpanElement>(null);
  // How a partner wants it, on items CLP lets them sell to their members: Buy wholesale, or Sell to members.
  const [mode, setMode] = useState<'ws' | 'sell'>('ws');
  const [prog, setProg] = useState<WsProgram>(item.programs[0] ?? 'pod');
  const [retailText, setRetailText] = useState(String(item.retail ?? ''));
  const [selling, setSelling] = useState(false);
  const [sellError, setSellError] = useState('');
  const [sold, setSold] = useState<Partial<Record<WsProgram, boolean>>>({});

  /** A change to the design, undoable in the studio. */
  const change = (patch: Partial<WsDesign>) => {
    setHist((h) => [...h, design].slice(-40));
    setFut([]);
    setDesign((d) => ({ ...d, ...patch }));
  };
  const undo = () => {
    if (!hist.length) return;
    setFut((f) => [...f, design]);
    setDesign(hist[hist.length - 1]);
    setHist((h) => h.slice(0, -1));
  };
  const redo = () => {
    if (!fut.length) return;
    setHist((h) => [...h, design]);
    setDesign(fut[fut.length - 1]);
    setFut((f) => f.slice(0, -1));
  };
  // A partner's earlier order of it: Reorder fills the page in (item/useReorder.ts).
  const ro = useReorder(partner, reorderId, { item, ws, design, typed, change, setQty, delivery });

  // The item's colours (a medal's metals); the one in use across Wholesale when the item has it, else its first.
  const palette = sh.fixed ? METALS : colorsOf(item);
  const color = sh.fixed ? metal : colorFor(item, ws.ic);
  const players = rosterOf(rost);
  const player = players[Math.min(rIdx, Math.max(0, players.length - 1))] ?? { name: 'NAME', num: '00' };
  const sizes = item.sizes.length ? item.sizes : ['Qty'];
  // A size not offered in the picked color counts for nothing.
  const qty = Object.fromEntries(Object.entries(typed).filter(([z]) => !isOff(item, color, z === 'Qty' ? '' : z)));
  const total = sizes.reduce((n, z) => n + (Number(qty[z]) || 0), 0);
  const enough = total >= item.min;
  const inColor = availFor(item, color);
  const over = item.stock === 'in' && total > inColor;
  const used = usedLocs(item, design);
  const uniq = [...new Set(locs.map((l) => design.art[l]).filter(Boolean))].map((id) => ws.asset(id)).filter((a): a is WsAsset => Boolean(a));
  // A guest's artwork starts uploading as soon as it's on the design: Request a quote then waits for little or nothing.
  const pending = uniq.filter((a) => a.kind === 'img' && a.src).map((a) => a.src!).join('|');
  useEffect(() => {
    if (!pending) return;
    for (const src of pending.split('|')) preloadGuestImage(src);
  }, [pending]);
  const pend = uniq.filter((a) => a.status !== 'ok');
  const noPrice = priceHidden(item);
  // Each print spot used counts (the same logo front and back is two spots, as the spot cards price it).
  const amount = amountOf(item, total, Math.max(1, used.length)) + extrasOf(item, color, qty, answers);
  const missing = optionMissing(item, answers);
  // Where it goes (the delivery address's ZIP, else the shop's place) and when it'd arrive there.
  const savedAddress = delivery.book?.addresses.find((x) => x.id === delivery.choice);
  const zip = (savedAddress ?? delivery.draft).postalCode || zipOf(shipTo);
  const about = aboutWords(planOf(item, zip));
  const counts = [palette.length > 1 ? `${palette.length} colors` : '', item.sizes.length > 1 ? `${item.sizes.length} sizes` : ''].filter(Boolean).join(' · ');
  // The cards' source line, as the design's kicker ("NIKE · NAME BRAND", "DISTRIBUTOR PARTNER · IN STOCK" only while it is).
  const tagLine = sourceLine(item).toUpperCase();
  const canOrder = partner && !noPrice && enough && !pend.length && uniq.length > 0 && item.stock === 'in' && !item.back && !over;
  // Sell to members (partners, on items with a program): the retail price they set (never under the lowest) and their share.
  const canSell = partner && item.programs.length > 0;
  const sell = canSell && mode === 'sell';
  const program = programOf(prog);
  const retailMin = item.retailMin ?? 0;
  const retailAsked = Number(retailText.replace(/[^0-9.]/g, '')) || 0;
  const retailLow = retailAsked < retailMin;
  const earn = (retailLow ? retailMin : retailAsked) * shareOf(prog, shares);
  const pctOf = (id: WsProgram) => `${Math.round(shareOf(id, shares) * 100)}%`;
  const sellText =
    item.programs.length > 1
      ? `Add it to your store and earn ${pctOf('pod')} on every sale, or run a pre-order and earn ${pctOf('pre')}. CLP makes and ships it.`
      : item.programs[0] === 'pod'
        ? `Add it to your store and earn ${pctOf('pod')} on every sale. CLP makes and ships each order to the buyer.`
        : `Run a pre-order and earn ${pctOf('pre')}. CLP makes everything in one batch and ships it to you to hand out.`;
  const fav = ws.isFav(item.id);

  // The checks before sending, as the board's box shows them.
  const checks: [string, string, string, string][] = [];
  if (!uniq.length) checks.push(['!', '#999999', 'Choose artwork', 'Pick a logo from your brand assets or upload a file.']);
  else if (pend.length) checks.push(['!', '#B03A2E', `${pend.map((a) => a.name).join(', ')} needs approval`, 'New artwork gets a quick check from our team, usually within 1 business day. Send your quote request now and we check it with it.']);
  else checks.push(['✓', '#1E7A45', 'Artwork approved', `${uniq.map((a) => a.name).join(', ')} · ${used.length} ${used.length === 1 ? 'print spot' : 'print spots'}`]);
  checks.push(
    enough
      ? ['✓', '#1E7A45', `${total} pieces`, item.stock === 'in' ? (over ? `More than we have in stock (${inColor}). We’ll quote the rest.` : `In stock · ships in ${item.lead}`) : `Made to order · ${item.lead}`]
      : ['!', '#999999', total ? `Add ${item.min - total} more` : 'Add quantities', `Minimum order is ${item.min} ${item.min === 1 ? 'piece' : 'pieces'}.`],
  );

  const send = async (kind: BulkKind) => {
    setError('');
    if (!enough) return setError(`Add at least ${item.min} pieces.`);
    if (missing) return setError(`Answer ${missing} first.`);
    if (!partner && (!contact.name.trim() || !EMAIL.test(contact.email.trim()))) return setError('Enter your name and a valid email for the quote.');
    const address = kind === 'saved' ? null : delivery.check();
    if (kind !== 'saved' && !address) return setError('Enter the full delivery address with its ZIP code.');
    // The date the team needs it in hand plans production (the design: required). Never a day already gone.
    const inHands = contact.inHands;
    if (kind !== 'saved' && (!/^\d{4}-\d{2}-\d{2}$/.test(inHands) || inHands < isoDay(new Date()))) {
      const why = inHands ? 'Pick an in-hands date from today on.' : 'Add your in-hands date so we can plan production around it.';
      setInHandsError(why);
      return setError(why);
    }
    setBusy(kind);
    try {
      // Their artwork as links (a guest's kept with their cart, most already uploaded when picked) and a mockup of each
      // print spot in use go up together, not one after the other.
      const imgs = uniq.filter((a) => a.kind === 'img' && a.src);
      const picture = async (l: string) => {
        const svg = mockRef.current?.querySelector(`[data-loc="${l}"] svg`) as SVGSVGElement | null;
        if (!svg) return '';
        try {
          return partner ? await uploadImage(await mockupPng(svg)) : await uploadGuestImage(await imageDataUrl(await mockupPng(svg, 800), 800));
        } catch {
          // The request goes without that picture.
          return '';
        }
      };
      const shots = used.length ? used : [loc];
      const [urls, pics] = await Promise.all([Promise.all(imgs.map((a) => guestImage(a.src!))), Promise.all(shots.map(picture))]);
      const logo = urls[0] ?? '';
      // The first spot's mockup is the request's picture; every spot's goes with its print spot for CLP and the maker.
      const mockup = pics.find(Boolean) ?? '';
      const fileOf = new Map(imgs.map((a, i) => [a.id, urls[i] ?? '']));
      const placements = used.length ? placementsOf(item, design, ws.asset, (id) => fileOf.get(id) ?? '', Object.fromEntries(shots.map((l, i) => [l, pics[i]]))) : null;
      const sizeLine = sizes.filter((z) => Number(qty[z]) > 0).map((z) => (z === 'Qty' ? `${qty[z]}` : `${z} ${qty[z]}`)).join(' · ');
      const colorName = palette.find(([c]) => c === color)?.[1] ?? color;
      const brief = [
        `${item.name} (${item.brand}) · ${colorName} · ${total} pieces${sizeLine && sizes.length > 1 ? ` (${sizeLine})` : ''}`,
        ro.ref ? `Reorder of ${ro.ref} (started from that order’s art and sizes)` : '',
        `Design: ${designSummary(item, design, ws.asset, players.length) || 'no artwork yet'}`,
        Object.keys(design.ros).some((l) => design.ros[l]) ? `Names & numbers: ${players.map((p) => `${p.name} ${p.num}`).join(', ')}` : '',
        optionsText(item, answers) ? `Options: ${optionsText(item, answers)}` : '',
        noPrice ? `Price on request (${item.deco[0]})` : `${kind === 'order' ? 'Order' : 'Estimate'}: ${money(amount)} (${money(amount / total)}/ea, ${item.deco[0]})`,
        notes.trim() ? `Notes: ${notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      const input = {
        itemId: item.id,
        kind,
        // Its sizes and how many of each (an item without sizes: the total).
        styles: sizes.filter((z) => z !== 'Qty' && Number(qty[z]) > 0).map((z) => ({ name: z, qty: Number(qty[z]) })),
        qty: total,
        priorities: [],
        mode: 'design' as const,
        brief: brief.slice(0, 2000),
        // The API keeps a design as plain settings: here the item colour, the uploaded logo, the Wholesale item and its spots.
        design: { base: /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#111111', logo, logoOn: Boolean(logo), wholesaleItem: item.id, ...(placements ? { placements } : {}) } as unknown as StudioDesign,
        mockup,
        ...(partner
          ? address
            ? { contact: { name: '', organization: '', email: '', inHands: contact.inHands, message: '', logoLink: '', address } }
            : {}
          : { contact: { ...contact, name: contact.name.trim(), email: contact.email.trim(), message: notes.trim(), logoLink: '', address } }),
      };
      const r = partner ? await createDesign(input) : await sendGuestQuote(input);
      onSent(r);
      void delivery.keep();
      setDone({ kind, ref: r.ref ?? '', r });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send it. Please try again.');
    } finally {
      setBusy('');
    }
  };

  /** Add to my store: the item with this artwork and colour as a print-on-demand product of theirs (CLP checks it first). */
  const sellIt = async () => {
    setSellError('');
    if (!uniq.length) return setSellError('Choose your artwork first.');
    if (retailLow) return setSellError(`The lowest retail price for this item is ${money(retailMin)}.`);
    const svg = mockRef.current?.querySelector('svg');
    if (!svg) return setSellError('The mockup isn’t ready yet. Try again in a moment.');
    setSelling(true);
    try {
      const mockup = await uploadImage(await mockupPng(svg as SVGSVGElement));
      const logo = uniq.find((a) => a.kind === 'img' && a.src && /^https:\/\//.test(a.src))?.src ?? '';
      await sellInMyStore({ itemId: item.id, program: prog, price: Math.round(retailAsked * 100) / 100, mockup, color, logo, spots: used });
      setSold((s) => ({ ...s, [prog]: true }));
    } catch (err) {
      setSellError(err instanceof Error ? err.message : 'Could not add it. Please try again.');
    } finally {
      setSelling(false);
    }
  };

  // What the box's buttons do: a request's kind, or nothing yet (a disabled button).
  let primary: [string, BulkKind | null] = ['Request a Quote', 'quote'];
  let secondary: [string, BulkKind] | null = null;
  let fine = `Quoted by ${handlerOf(item)} within 2 business days.`;
  if (!partner) {
    primary = [enough ? 'Request a Quote' : `Add at Least ${item.min} to Request a Quote`, enough ? 'quote' : null];
    fine = 'Anyone can request a quote. Partners get pricing, mockups and online ordering.';
  } else if (!uniq.length) {
    primary = ['Choose Artwork to Continue', null];
    secondary = ['Request a Quote Without Art', 'quote'];
    fine = 'No logo yet? Our designers can make a proof from your notes.';
  } else if (!enough) primary = [`Add at Least ${item.min} Pieces`, null];
  else if (canOrder) {
    primary = [`Place Order · ${money(amount)}`, 'order'];
    secondary = ['Request a Quote Instead', 'quote'];
    fine = 'We send a final proof before anything is made. Taxes and shipping on your invoice.';
  } else fine = `${item.stock === 'mto' ? 'Made to order. ' : pend.length ? 'New artwork is checked with your quote. ' : 'More than we have in stock. '}Quoted by ${handlerOf(item)} within 2 business days.`;


  return (
    <>
      <section className={w.itemWrap}>
        <nav className={w.crumbs} aria-label="Breadcrumb">
          <Link href={shopHref()}>Shop</Link>
          {'  ›  '}
          <Link href={shopHref({ view: 'bulk' })}>Wholesale</Link>
          {'  ›  '}
          <Link href={shopHref({ view: 'bulk', wcat: item.cat })}>{item.cat}</Link>
          {'  ›  '}
          <span>{item.name}</span>
        </nav>
        <div className={w.itemGrid}>
          <div className={w.itemLeft}>
            <ItemGallery
              item={item}
              locs={locs}
              loc={loc}
              onLoc={setLoc}
              color={color}
              colors={palette.map(([c]) => c)}
              show={ws.mock}
              asset={(l) => ws.asset(design.art[l] ?? '')}
              spot={(l) => spotOf(design, l, player)}
              mockRef={mockRef}
              used={used}
              save={
                <button type="button" className={w.saveFav} aria-pressed={fav} onClick={() => setSaving(true)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={fav ? '#B03A2E' : 'none'} stroke={fav ? '#B03A2E' : '#111111'} strokeWidth="2" strokeLinejoin="round" aria-hidden>
                    <path d="M12 21 3.5 12.7A5 5 0 0 1 12 6a5 5 0 0 1 8.5 6.7z" />
                  </svg>
                  {fav ? 'Saved' : 'Save'}
                </button>
              }
            />
          </div>

          <div className={w.itemRight}>
            <div className={w.itemHead}>
              <span className={w.kicker}>{tagLine}</span>
              <h1 className={w.itemName}>{item.name}</h1>
              <span className={w.stock}>
                <span style={{ background: availDot(item) }} />
                {[availWord(item), about ? `arrives in ${about}` : 'date confirmed on quote', `min ${item.min}`].join(' · ')}
              </span>
              {item.back && (notify || suggestAlt) && (
                <div className={w.backBox}>
                  {notify && (
                    <>
                      <span>Get an email the day it’s back in stock. You can still request a quote now and we’ll hold your spot in line.</span>
                      <NotifyBack itemId={item.id} email={studio.user?.email ?? ''} />
                    </>
                  )}
                  {suggestAlt && <SimilarInStock item={item} all={all} />}
                </div>
              )}
              <ConditionNote item={item} />
              <span className={w.itemDesc}>{counts ? `${counts}. ` : ''}Add your logo the way you choose.</span>
              {canSell && (
                <div className={w.modes} role="group" aria-label="How you want it">
                  <button type="button" aria-pressed={!sell} onClick={() => setMode('ws')}>
                    <strong>Buy Wholesale</strong>
                    <span>For your team. Yours to use however you like.</span>
                  </button>
                  <button type="button" aria-pressed={sell} onClick={() => setMode('sell')}>
                    <strong>Sell to Members</strong>
                    <span>Retail price. You earn {item.programs.map(pctOf).join(' or ')}.</span>
                  </button>
                </div>
              )}
              {sell ? (
                <>
                  <div className={w.retail}>
                    <div>
                      <span>Members pay (retail)</span>
                      <strong>{money(retailAsked || item.retail || 0)} each</strong>
                    </div>
                    <div>
                      <span>You earn per piece</span>
                      <strong>
                        {money(earn)} ({pctOf(prog)})
                      </strong>
                    </div>
                  </div>
                  <span className={w.retailNote}>{program.note}</span>
                </>
              ) : (
                <WsItemPrice item={item} total={total} />
              )}
            </div>

            <div className={w.step}>
              <span className={w.stepHead}>
                <span className={w.stepN}>1</span>
                <strong>Item Color</strong>
              </span>
              <div className={w.colorChips}>
                <FabricSwatch item={item} />
                {palette.map(([c, name]) => (
                  <button key={c} type="button" className={w.colorChip} aria-pressed={color === c} onClick={() => {
                    if (sh.fixed) setMetal(c);
                    else ws.update({ ic: c });
                  }}>
                    <span style={{ background: c }} />
                    {name}
                  </button>
                ))}
              </div>
            </div>

            {/* Anyone designs here (a guest, a member, a partner): their artwork goes with the request. */}
            <div className={w.step}>
              <span className={w.stepHead}>
                <span className={w.stepN}>2</span>
                <strong>Add Your Logo</strong>
              </span>
              <AddYourLogo item={item} locs={locs} loc={loc} onLoc={setLoc} design={design} change={change} ws={ws} studio={studio} onStudio={(tool) => setStudioOpen(tool)} showPrice={!noPrice && !sell} />
            </div>

            {!sell && (
              <div className={w.step}>
                <span className={w.stepHead}>
                  <span className={w.stepN}>3</span>
                  <strong>Quantity</strong>
                </span>
                <WsQuantities item={item} color={color} sizes={sizes} qty={typed} onQty={setQty} />
                {item.options?.length ? <WsOptions item={item} answers={answers} onChange={setAnswers} /> : null}
                <span className={w.qtyFoot}>
                  <span data-short={total > 0 && !enough}>
                    {total && !enough ? `Minimum ${item.min} pieces` : over ? 'Over stock: we’ll quote the extra' : `Minimum ${item.min} ${item.min === 1 ? 'piece' : 'pieces'}${sizes.length > 1 ? ' · mix sizes freely' : ''}`}
                    {sizes.length > 1 && (
                      <>
                        {' · '}
                        <button type="button" className={w.linkBtn} onClick={() => setRosterOpen(true)}>
                          Paste a Roster
                        </button>
                      </>
                    )}
                  </span>
                  <strong>
                    {total} {total === 1 ? 'piece' : 'pieces'}
                    {total && !noPrice ? ` · ${money(amount)}` : ''}
                  </strong>
                </span>
              </div>
            )}

            {!sell && (
              <div className={w.step}>
                <span className={w.stepHead}>
                  <span className={w.stepN}>4</span>
                  <strong>Notes for Our Designers</strong>
                </span>
                <textarea className={w.textarea} rows={3} maxLength={1500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Placement details, names and numbers, deadline, event date…" />
              </div>
            )}

            {canSell && !sell && (
              <button
                type="button"
                className={w.sellCard}
                onClick={() => {
                  setMode('sell');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className={w.sellCardText}>
                  <strong>Selling to your members instead?</strong>
                  <span>{sellText}</span>
                  <span className={w.sellTags}>
                    {item.programs.map((id) => (
                      <span key={id} data-pre={id === 'pre'}>
                        {programOf(id).label} · {pctOf(id)}
                      </span>
                    ))}
                  </span>
                </span>
                <span className={w.sellCardGo}>See Retail Pricing →</span>
              </button>
            )}

            {!partner && (
              <div className={w.step}>
                <span className={w.stepHead}>
                  <span className={w.stepN}>5</span>
                  <strong>Your details</strong>
                </span>
                <div className={w.fields}>
                  <label className={w.field}>
                    Name
                    <input value={contact.name} maxLength={120} autoComplete="name" onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="Your name" />
                  </label>
                  <label className={w.field}>
                    Email
                    <input type="email" value={contact.email} maxLength={200} autoComplete="email" onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="you@example.com" />
                  </label>
                  <label className={w.field}>
                    Team, school or company
                    <input value={contact.organization} maxLength={120} autoComplete="organization" onChange={(e) => setContact({ ...contact, organization: e.target.value })} />
                  </label>
                </div>
              </div>
            )}

            {!sell && ro.past && <OrderedBefore past={ro.past} on={Boolean(ro.ref)} art={ro.art} onReorder={ro.reorder} onToggle={ro.toggle} />}

            {!sell && (
              <DeliveryDates
                item={item}
                address={delivery}
                zip={zip}
                inHands={contact.inHands}
                onInHands={(d) => (setContact({ ...contact, inHands: d }), setInHandsError(''))}
                inHandsError={inHandsError}
                pieces={total}
              />
            )}

            {sell ? (
              <div className={w.sellBox}>
                <span className={w.sellKicker}>SELL TO YOUR MEMBERS</span>
                <div className={w.progs}>
                  {item.programs.map((id) => (
                    <button key={id} type="button" aria-pressed={prog === id} onClick={() => (setProg(id), setSellError(''))}>
                      <span className={w.progHead}>
                        <strong>{programOf(id).label}</strong>
                        <strong>{pctOf(id)}</strong>
                      </span>
                      <span>{programOf(id).blurb}</span>
                    </button>
                  ))}
                </div>
                <div className={w.priceRow}>
                  <label>
                    Retail price members pay
                    <input type="text" inputMode="decimal" aria-label="Retail price" value={retailText} onChange={(e) => setRetailText(e.target.value.replace(/[^0-9.]/g, '').slice(0, 8))} />
                  </label>
                  <span className={w.earn}>
                    <span>You earn per sale</span>
                    <strong>{money(earn)}</strong>
                    <span className={w.earnNote} data-low={retailLow}>
                      {retailLow
                        ? `Minimum price for this item is ${money(retailMin)}. You can go higher, not lower.`
                        : `${pctOf(prog)} of ${money(retailAsked)} · suggested ${money(item.retail ?? 0)}, minimum ${money(retailMin)}. Price it higher to earn more.`}
                    </span>
                  </span>
                </div>
                {pend.length > 0 && <span className={w.sellWarn}>Your artwork needs a quick approval before it goes live. We’ll check it as soon as you add it.</span>}
                {sellError && (
                  <span className={w.sellError} role="alert">
                    {sellError}
                  </span>
                )}
                {prog === 'pre' ? (
                  <span className={w.sellWarn}>Pre-orders open with Sell & earn, coming next. Choose print on demand to sell it now.</span>
                ) : sold.pod ? (
                  <span className={w.sellDone} role="status">
                    ✓ Added to your store. CLP checks the artwork, then you publish it from My Store.
                  </span>
                ) : null}
                <div className={w.sellBtns}>
                  <button type="button" className={w.sellGo} disabled={selling || prog === 'pre' || Boolean(sold[prog])} onClick={sellIt}>
                    {selling ? 'Adding…' : sold[prog] ? '✓ Added to Your Store' : prog === 'pod' ? 'Add to My Store' : 'Add to a Pre-Order'}
                  </button>
                  <a className={w.sellManage} href={`${ADMIN_URL}/store/`} target="_blank" rel="noopener">
                    Manage in My Store →
                  </a>
                </div>
                <span className={w.sellFine}>Members pay the retail price and CLP handles checkout, making and shipping. Your share is paid out to you. Buying wholesale instead? Switch to Buy Wholesale above.</span>
              </div>
            ) : done ? (
              <div className={w.done}>
                <span className={w.doneHead}>
                  <span className={w.doneMark}>✓</span>
                  <span>
                    <strong>{done.kind === 'order' ? 'Order placed' : 'Quote requested'}</strong>
                    <span>{[done.ref, `${total} pieces`, item.name].filter(Boolean).join(' · ')}</span>
                  </span>
                </span>
                <span className={w.doneText}>
                  {done.kind === 'order' ? 'Next, send your production files (vector logo and the rest) from Quote Requests. We send a final proof before production.' : `You’ll get a quote from ${handlerOf(item)} within 2 business days. Send your production files from Quote Requests to start sooner.`}
                </span>
                <SendFilesNow request={done.r} partner={partner} />
                <span className={w.doneSteps}>
                  {CLIENT_STEPS.map((label, i) => (
                    <span key={label} data-on={false} data-now={i === 0}>
                      <i />
                      {label}
                    </span>
                  ))}
                </span>
                <span className={w.doneBtns}>
                  <button type="button" className={w.goldBtn} onClick={onShowRequests}>
                    View Quote Requests
                  </button>
                  <Link href={shopHref({ view: 'bulk' })} className={w.ghostBtn}>
                    Keep Browsing
                  </Link>
                </span>
              </div>
            ) : (
              <div id="ws-quote" className={w.action}>
                {checks.map(([i, bg, t, d]) => (
                  <span key={t} className={w.check}>
                    <span style={{ background: bg }}>{i}</span>
                    <span>
                      <strong>{t}</strong>
                      <span>{d}</span>
                    </span>
                  </span>
                ))}
                {error && (
                  <span className={w.error} role="alert">
                    {error}
                  </span>
                )}
                <span className={w.actionBtns}>
                  <button type="button" className={w.primary} disabled={Boolean(busy) || !primary[1]} onClick={() => primary[1] && send(primary[1])}>
                    {busy ? 'Sending…' : primary[0]}
                  </button>
                  {secondary && (
                    <button type="button" className={w.secondary} disabled={Boolean(busy)} onClick={() => secondary && send(secondary[1])}>
                      {secondary[0]}
                    </button>
                  )}
                </span>
                <span className={w.fine}>{fine}</span>
              </div>
            )}
          </div>
        </div>
        <ItemAccordions item={item} partner={partner} />
      </section>

      <WsRelated item={item} all={all} ws={ws} />

      {saving && <SaveModal item={item} ws={ws} onClose={() => setSaving(false)} />}
      {rosterOpen && (
        <RosterPaste
          sizes={item.sizes}
          onClose={() => setRosterOpen(false)}
          onUse={(read) => {
            setQty(Object.fromEntries(Object.entries(read.qty).map(([z, n]) => [z, String(n)])));
            setRost(read.players);
            setRIdx(0);
            setRosterOpen(false);
          }}
        />
      )}
      {studioOpen && (
        <WholesaleStudio
          item={item}
          studio={studio}
          ws={ws}
          tool0={studioOpen}
          loc={loc}
          setLoc={setLoc}
          design={design}
          change={change}
          undo={hist.length ? undo : null}
          redo={fut.length ? redo : null}
          color={color}
          setColor={(c) => (sh.fixed ? setMetal(c) : ws.update({ ic: c }))}
          rost={rost}
          setRost={(t) => {
            setRost(t);
            setRIdx(0);
          }}
          rIdx={rIdx}
          setRIdx={setRIdx}
          apparel={APPAREL.includes(item.shape)}
          onFillQty={(n) => setQty({ ...typed, [sizes.includes('M') ? 'M' : 'Qty']: String(n) })}
          onClose={() => setStudioOpen(false)}
        />
      )}
    </>
  );
}
