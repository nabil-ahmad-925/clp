/* eslint-disable @next/next/no-img-element -- the photos they just uploaded. */
'use client';

import { useEffect, useState } from 'react';
import { colorsOf, type WsItem } from '@/content/wholesale';
import { uploadImage } from '@/content/partnerSession';
import { myReviewState, postReview, RATING_WORDS, TEAM_TYPES, type MyReview, type ReviewableOrder } from '@/content/wsReviews';
import Modal from './Modal';
import r from './reviews.module.css';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
type Form = { rating: number; title: string; text: string; color: string; size: string; teamType: string; showTeam: boolean; photos: string[] };

/** The form, from the order (its color and first size) or the review they wrote of it. */
function formFor(item: WsItem, o: ReviewableOrder, mine?: MyReview): Form {
  const color = colorsOf(item).find(([c]) => c.toUpperCase() === o.color.toUpperCase())?.[1] ?? '';
  if (mine) return { rating: mine.rating, title: mine.title, text: mine.text, color: mine.color, size: mine.size, teamType: mine.teamType, showTeam: Boolean(mine.team), photos: mine.photos };
  return { rating: 0, title: '', text: '', color, size: o.styles[0]?.name ?? '', teamType: '', showTeam: true, photos: [] };
}

/**
 * Write a review (the design's, for a partner): from one of their orders of the item ("Verified order"), the rating,
 * headline, what they thought, the color, size and team type, photos, and whether their team's name shows. Writing it
 * again for the same order changes it.
 */
export default function WriteReview({ item, onPosted, onClose }: { item: WsItem; onPosted: () => void; onClose: () => void }) {
  const [state, setState] = useState<{ orders: ReviewableOrder[]; reviews: MyReview[] } | null>(null);
  const [loadError, setLoadError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    myReviewState(item.id).then(
      (s) => {
        if (!live) return;
        setState(s);
        // The first order not reviewed yet, else the latest.
        const o = s.orders.find((x) => !x.reviewed) ?? s.orders[0];
        if (!o) return;
        setOrderId(o.id);
        setForm(formFor(item, o, s.reviews.find((v) => v.requestId === o.id)));
      },
      (err) => live && setLoadError(err instanceof Error ? err.message : 'We couldn’t load your orders.'),
    );
    return () => {
      live = false;
    };
  }, [item, attempt]);
  const order = state?.orders.find((o) => o.id === orderId);
  const mine = state?.reviews.find((v) => v.requestId === orderId);
  const pick = (id: string) => {
    const o = state?.orders.find((x) => x.id === id);
    if (!o || !state) return;
    setOrderId(id);
    setForm(formFor(item, o, state.reviews.find((v) => v.requestId === id)));
    setError('');
  };
  const set = (patch: Partial<Form>) => (setForm((f) => f && { ...f, ...patch }), setError(''));
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length || !form) return;
    const list = [...files].slice(0, 4 - form.photos.length);
    if (list.some((f) => !PHOTO_TYPES.includes(f.type))) return setError('Photos can be PNG, JPG or WebP.');
    if (list.some((f) => f.size > 8_000_000)) return setError('Each photo can be up to 8 MB.');
    setUploading(true);
    try {
      const urls = await Promise.all(list.map((f) => uploadImage(f)));
      setForm((f) => f && { ...f, photos: [...f.photos, ...urls].slice(0, 4) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A photo didn’t upload. Try again.');
    } finally {
      setUploading(false);
    }
  };
  const submit = async () => {
    if (!form || !order) return;
    if (!form.rating) return setError('Pick a star rating.');
    if (form.text.trim().length < 10) return setError('Write a few words about your order.');
    setBusy(true);
    try {
      await postReview({ requestId: order.id, ...form, title: form.title.trim(), text: form.text.trim() });
      onPosted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your review didn’t post. Try again.');
      setBusy(false);
    }
  };
  const colors = colorsOf(item).map(([, n]) => n);
  const sizes = item.sizes.length ? item.sizes : [];
  const foot = form && order && (
    <>
      <button type="button" className={r.light} onClick={onClose}>
        Cancel
      </button>
      <button type="button" className={r.dark} onClick={submit} disabled={busy || uploading}>
        {busy ? 'Posting…' : mine ? 'Update Review' : 'Post Review'}
      </button>
    </>
  );
  return (
    <Modal title={mine ? 'Update Your Review' : 'Write a Review'} onClose={onClose} foot={foot || undefined}>
      {loadError ? (
        <div className={r.formError} role="alert">
          {loadError}{' '}
          <button type="button" className={r.link} onClick={() => (setLoadError(''), setAttempt((n) => n + 1))}>
            Try Again
          </button>
        </div>
      ) : !state ? (
        <div role="status" aria-label="Loading your orders">
          <span className={r.shimmer} style={{ display: 'block', height: 48 }} />
          <span className={r.shimmer} style={{ display: 'block', height: 160, marginTop: 14 }} />
        </div>
      ) : !order || !form ? (
        <p>Reviews come from your CLP orders of {item.name}. Once you’ve ordered it and your quote is approved, you can review it here.</p>
      ) : (
        <>
          <div className={r.verifiedBox}>
            ✓ <span>
              <b>Verified order</b> · you ordered this on {day(order.placedAt)} ({order.qty} pieces){mine ? '. You reviewed it, and saving changes your review.' : ''}
            </span>
          </div>
          {state.orders.length > 1 && (
            <label className={r.field}>
              Your order
              <select value={orderId} onChange={(e) => pick(e.target.value)}>
                {state.orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {day(o.placedAt)} · {o.qty} pieces{o.reviewed ? ' · reviewed' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className={r.fieldLabel}>Your rating</div>
          <div className={r.pick} role="radiogroup" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" role="radio" aria-checked={form.rating === i} data-on={i <= form.rating} aria-label={`${i} star${i > 1 ? 's' : ''}`} onClick={() => set({ rating: i })}>
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
                  <path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.5 6.6-.8z" />
                </svg>
              </button>
            ))}
            <em>{form.rating ? RATING_WORDS[form.rating] : 'Tap a star'}</em>
          </div>
          <label className={r.field}>
            Headline
            <input value={form.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} placeholder="Sum it up in a few words" />
          </label>
          <label className={r.field}>
            Your review
            <textarea rows={4} value={form.text} maxLength={2000} onChange={(e) => set({ text: e.target.value })} placeholder="How was the quality, fit, proof and delivery?" />
          </label>
          <div className={r.g3}>
            <label className={r.field}>
              Color
              <select value={form.color} onChange={(e) => set({ color: e.target.value })}>
                <option value="">Choose…</option>
                {colors.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className={r.field}>
              Size
              <select value={form.size} onChange={(e) => set({ size: e.target.value })}>
                <option value="">{sizes.length ? 'Choose…' : 'One size'}</option>
                {sizes.map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </label>
            <label className={r.field}>
              Team type
              <select value={form.teamType} onChange={(e) => set({ teamType: e.target.value })}>
                <option value="">Choose…</option>
                {TEAM_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          {form.photos.length > 0 && (
            <div className={r.upThumbs}>
              {form.photos.map((src) => (
                <span key={src}>
                  <img src={src} alt="" />
                  <button type="button" aria-label="Remove this photo" onClick={() => set({ photos: form.photos.filter((p) => p !== src) })}>
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
          {form.photos.length < 4 && (
            <label className={r.upload}>
              {uploading ? 'Adding your photos…' : '+ Add Photos'}
              <input type="file" accept={PHOTO_TYPES.join(',')} multiple hidden disabled={uploading} onChange={(e) => (void addPhotos(e.target.files), (e.target.value = ''))} />
            </label>
          )}
          <label className={r.check}>
            <input type="checkbox" checked={form.showTeam} onChange={(e) => set({ showTeam: e.target.checked })} /> Show my team name
          </label>
          {error && (
            <div className={r.formError} role="alert">
              {error}
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
