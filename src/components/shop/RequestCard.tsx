'use client';
/* eslint-disable @next/next/no-img-element -- a request's mockup, as it was sent. */

import { useRef, useState, type ChangeEvent } from 'react';
import { designAction, guestRequestAction, uploadGuestImage, type BulkRequest, type RequestAction, type RequestActionInput } from '@/content/bulk';
import { canPay } from '@/content/bulkStages';
import { expired, findingIt, needsYou, statusOf, trackOf } from '@/content/requestStatus';
import { uploadImage } from '@/content/partnerSession';
import { taxNote } from '@/content/quoteTax';
import { addsWords } from '@/content/sizeAdds';
import { money, type WsItem } from '@/content/wholesale';
import { imageDataUrl } from './useStudio';
import type { Wholesale } from './wholesaleStore';
import RequestFiles from './RequestFiles';
import RequestCheckpoints from './RequestCheckpoints';
import RequestPay from './RequestPay';
import RequestShipChoice from './RequestShipChoice';
import RequestSamples from './RequestSamples';
import RequestStage from './RequestStage';
import RequestReorder from './RequestReorder';
import RequestShipping from './RequestShipping';
import WsMock from './WsMock';
import RequestFinding from './sourcing/RequestFinding';
import RequestProject from './sourcing/RequestProject';
import w from './wholesale.module.css';
import RequestTrack from './RequestTrack';
import RequestMessages from './RequestMessages';
import { requestAnchor } from './useScrollToRequest';

/**
 * One quote request or order on Quote Requests (WholesaleRequests): its status, where it is, the CLP team's note, its
 * steps (files, proof, payment, samples, shipping) and what to do next. An item of an order (OrderCard) is approved
 * and its deposit paid with the order.
 */
const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** A cancelled order's refund, in words. */
function refundText(r: BulkRequest) {
  const f = r.refund;
  if (!f || f.paid <= 0) return 'Nothing was paid, so nothing is owed.';
  if (f.due <= 0) return `All ${money(f.paid)} you paid was refunded.`;
  return f.due < f.paid ? `We’re paying back the other ${money(f.due)} of the ${money(f.paid)} you paid, the way you paid.` : `We’re paying back the ${money(f.paid)} you paid, the way you paid.`;
}

/** The note on a request: who it's from and what it says. */
function noteOf(r: BulkRequest): [string, string, string] | null {
  // Its steps say where it is (RequestFinding).
  if (findingIt(r)) return null;
  // Paused or cancelled by CLP: what it means for them (clp-api shared/bulk-hold.mjs, bulk-cancel.mjs).
  if (r.hold && r.status !== 'closed') return ['ON HOLD', r.hold.note || 'We’ve paused your order for now. We’ll be in touch about what’s next.', '#FBF3E2'];
  if (r.status === 'closed' && r.cancelled) return ['CANCELLED', `${r.cancelled.reason.replace(/[.!]*$/, '.')} ${refundText(r)}`, '#F7F6F3'];
  const q = r.quote;
  if (r.status === 'quoted' && q)
    return [
      'QUOTE FROM THE CLP TEAM',
      `${money(q.unitPrice)} each${q.sizeAdds?.length ? ` (bigger sizes: ${addsWords(q.sizeAdds)})` : ''}${q.partner ? ` (${q.partner.why.map((w) => w.name).join(', ')}, list ${money(q.partner.list)})` : ''} · ${q.qty} pieces · ${money(q.total)} ${r.shipOptions?.options.length ? 'for the items, shipping at cost below' : 'total'}${taxNote(q.tax)}${q.lead ? ` · ready in ${q.lead}` : ''}. ${expired(r) ? `Expired ${day(q.validUntil)}. Ask for changes and we’ll send an updated one.` : `Valid until ${day(q.validUntil)}. ${r.orderInfo ? 'It’s approved with the whole order above.' : 'Approve it and a 50% deposit starts production.'}`}`,
      '#F7F6F3',
    ];
  if (r.status === 'quoted') return ['QUOTE FROM THE CLP TEAM', 'We e-mailed you your quote. Reply to that e-mail to approve it or ask for changes.', '#F7F6F3'];
  if (r.status === 'changes') return ['FROM THE CLP TEAM', r.art?.note || 'Your artwork needs a change before production.', '#FBEAE8'];
  if (r.reply?.kind === 'changes' && r.status !== 'closed') return ['YOUR REQUEST', `You asked for changes ${day(r.reply.at)}: “${r.reply.note}”. We’ll send an updated quote.`, '#F7F6F3'];
  if (r.art?.state === 'resubmitted' && ['art', 'quote', 'maker', 'maker-in'].includes(r.status)) return ['YOUR UPDATE', `New file sent ${day(r.art.at)}. Our team is checking it with your quote.`, '#F7F6F3'];
  // Made (the finished-goods photos): what's left to pay before it ships.
  if (r.status === 'in-production' && r.producedAt) {
    const left = r.money?.balance ?? 0;
    return ['PRODUCTION COMPLETE', left > 0 && !r.po ? `Your order is made. Pay the remaining ${money(left)} and we ship it right away.` : 'Your order is made. It ships soon, and we’ll e-mail you the tracking.', left > 0 && !r.po ? '#FBF3E2' : '#F7F6F3'];
  }
  if (r.status === 'in-production') return ['UPDATE', `Approved${r.approvedAt ? ` ${day(r.approvedAt)}` : ''}${q ? ` · ${money(q.total)}` : ''}. It’s being made${q?.lead ? `, ready in ${q.lead}` : ''}. We’ll e-mail you the tracking when it ships.`, '#F7F6F3'];
  if (r.status === 'proof' && r.proof?.state === 'approved') return ['UPDATE', 'Thanks for approving your proof. Production is starting: we’ll update you as it’s made.', '#F7F6F3'];
  if (r.status === 'closed' && r.reply?.kind === 'declined') return ['YOUR REQUEST', `You declined this quote ${day(r.reply.at)}.`, '#F7F6F3'];
  if (['quote', 'maker', 'maker-in', 'new', 'art'].includes(r.status)) {
    return ['UPDATE', 'We’re preparing your quote. Expect it within 1 business day. Send your production files below so we can start right away.', '#F7F6F3'];
  }
  return null;
}

export default function RequestCard({ r, item: it, partner, ws, onChange, onContact }: { r: BulkRequest; item?: WsItem; partner: boolean; ws: Wholesale; onChange: (r: BulkRequest) => void; onContact: () => void }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState<'' | 'changes' | 'decline'>('');
  const [note, setNote] = useState('');
  const [link, setLink] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [chip, bg, fg] = statusOf(r);
  const n = noteOf(r);
  const q = r.quote;
  const act = async (action: RequestAction, input: RequestActionInput = {}) => {
    setBusy(action);
    setError('');
    try {
      onChange(await (partner ? designAction : guestRequestAction)(r.id, action, input));
      setOpen('');
      setNote('');
      setLink('');
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t go through. Please try again.');
      return false;
    } finally {
      setBusy('');
    }
  };
  const sendFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('new-artwork');
    setError('');
    try {
      const logo = partner ? await uploadImage(file) : await uploadGuestImage(await imageDataUrl(file, 1200, 200_000));
      await act('new-artwork', { logo });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That file didn’t upload. Try a PNG or JPG.');
      setBusy('');
    }
  };
  return (
    <div id={requestAnchor(r.id)} className={w.reqCard} data-on={needsYou(r)}>
      <span className={w.reqThumbBig}>
        {r.mockup ? <img src={r.mockup} alt="" /> : r.sourcing?.photo ? <img src={r.sourcing.photo} alt="" /> : it ? <WsMock item={it} asset={ws.asset(ws.lg)} color={ws.ic} className={w.cardSvgFull} /> : <span className={w.reqThumbNone}>{r.itemName.slice(0, 1)}</span>}
      </span>
      <div className={w.reqBody}>
        <div className={w.reqTop}>
          <span>
            <strong>{it?.name ?? r.itemName}</strong>
            <span>{[r.ref, `${r.qty} ${r.qty === 1 ? 'piece' : 'pieces'}`, `Sent ${day(r.createdAt)}`, q ? money(q.total) : ''].filter(Boolean).join(' · ')}</span>
          </span>
          <span className={w.reqChip} style={{ background: bg, color: fg }}>
            {chip}
          </span>
        </div>
        {r.status !== 'closed' && (
          <RequestTrack steps={trackOf(r)} />
        )}
        {n && (
          <div className={w.reqNoteBox} style={{ background: n[2] }}>
            <strong>{n[0]}</strong>
            <span>{n[1]}</span>
          </div>
        )}
        <RequestFinding r={r} />
        <RequestProject r={r} busy={Boolean(busy)} act={(action, input) => void act(action, input)} />
        <RequestCheckpoints r={r} />
        <RequestShipChoice r={r} busy={busy} act={(action, input) => void act(action, input)} />
        {/* An item of an order: its deposit (and its balance, shipped together) are the order's, paid on the order. */}
        {(!r.orderInfo || canPay(r)) && <RequestPay r={r} />}
        {/* Files are asked for once it's found and quoted. */}
        {!findingIt(r) && <RequestFiles r={r} item={it} color={ws.ic} busy={busy} act={(action, input) => void act(action, input)} />}
        <RequestStage r={r} busy={busy} act={(action, input) => void act(action, input)} />
        <RequestSamples r={r} busy={busy} act={(action, input) => void act(action, input)} />
        <RequestShipping r={r} busy={busy} act={(action, input) => void act(action, input)} />
        <RequestReorder r={r} partner={partner} />
        <RequestMessages r={r} busy={busy} act={act} />
        {r.status === 'changes' && (
          <div className={w.reqFile}>
            <span>
              <span className={w.kicker}>NEW ARTWORK</span>
              <strong>Send an updated file</strong>
              <span>A PNG or JPG upload, or a link to a vector file (AI, EPS, SVG, PDF).</span>
            </span>
            <span className={w.reqFileRow}>
              <button type="button" className={w.darkSm} disabled={Boolean(busy)} onClick={() => fileRef.current?.click()}>
                {busy === 'new-artwork' ? 'Sending…' : 'Upload New File'}
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={sendFile} />
              <input className={w.reqLink} type="url" placeholder="https://" value={link} maxLength={490} aria-label="Link to your file" onChange={(e) => setLink(e.target.value)} />
              <button type="button" className={w.lightSm} disabled={Boolean(busy) || !link.trim()} onClick={() => act('new-artwork', { link: link.trim() })}>
                Send Link
              </button>
            </span>
          </div>
        )}
        {open && (
          <div className={w.reqAsk}>
            <label className={w.field}>
              {open === 'changes' ? 'What should we change? Quantity, sizes, price, timing…' : 'Why are you declining? (optional)'}
              <textarea className={w.textarea} rows={3} maxLength={1000} value={note} autoFocus onChange={(e) => setNote(e.target.value)} />
            </label>
            <span className={w.reqActs}>
              <button type="button" className={w.darkSm} disabled={Boolean(busy) || (open === 'changes' && !note.trim())} onClick={() => act(open === 'changes' ? 'ask-changes' : 'decline', { note: note.trim() })}>
                {busy ? 'Sending…' : open === 'changes' ? 'Send to Our Team' : 'Decline Quote'}
              </button>
              <button type="button" className={w.textBtn} onClick={() => setOpen('')}>
                Cancel
              </button>
            </span>
          </div>
        )}
        {error && (
          <span className={w.error} role="alert">
            {error}
          </span>
        )}
        <div className={w.reqFoot}>
          <span>{it ? `Handled by ${it.src === 'direct' ? 'a CLP maker partner' : 'the CLP team'}` : 'Handled by the CLP team'}</span>
          <span className={w.reqActs}>
            {r.status === 'quoted' && q && !expired(r) && !r.orderInfo && (
              <button type="button" className={w.darkMd} disabled={Boolean(busy)} onClick={() => act('approve-quote')}>
                {busy === 'approve-quote' ? 'Approving…' : `Approve Quote · ${money(q.total)}`}
              </button>
            )}
            {r.status === 'quoted' && (
              <>
                <button type="button" className={w.lightMd} aria-expanded={open === 'changes'} disabled={Boolean(busy)} onClick={() => setOpen(open === 'changes' ? '' : 'changes')}>
                  Ask for Changes
                </button>
                <button type="button" className={`${w.lightMd} ${w.declineBtn}`} aria-expanded={open === 'decline'} disabled={Boolean(busy)} onClick={() => setOpen(open === 'decline' ? '' : 'decline')}>
                  Decline
                </button>
              </>
            )}
            <button type="button" className={w.lightMd} onClick={onContact}>
              Contact Us
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
