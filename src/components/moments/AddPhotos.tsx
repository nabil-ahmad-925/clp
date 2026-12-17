'use client';

import { useState } from 'react';
import momentTerms from '@/content/data/momentTerms.json';
import { addMomentPhotos, type MomentAlbum } from '@/content/moments';
import { PHOTO_TYPES, photoProblem } from '@/content/photoProcessing';
import type { UploadProgress } from '@/content/photoUpload';
import p from '../people/people.module.css';
import s from './moments.module.css';

/** The design's community-sharing terms, agreed once before a member's first photos (the admin's Rules shows the same). */
const TERMS = momentTerms.terms;
type Step = 'pick' | 'terms' | 'sending' | 'done';
const FAMILY = 'I’m a parent, guardian or family member of a player in this album.';

/**
 * Add to This Album (the design's three steps): choose photos, agree to the community-sharing terms (the first time;
 * on an album only players' families add to, they also confirm they're one), then send them, prepared in the browser as the admin's are (resized, location data removed, graded). Closes only
 * by its buttons or ✕, never while sending.
 */
export default function AddPhotos({ album, onClose, onDone }: { album: MomentAlbum; onClose: () => void; onDone: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [ticks, setTicks] = useState(TERMS.map(() => false));
  const askFamily = album.adding === 'families' && !album.family;
  const [family, setFamily] = useState(false);
  const [step, setStep] = useState<Step>('pick');
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [result, setResult] = useState<{ waiting: number; failed: UploadProgress['failed'] } | null>(null);
  const [error, setError] = useState('');
  const pick = (list: FileList | null) => {
    const all = [...(list ?? [])];
    setFiles(all.filter((f) => !photoProblem(f)));
    setSkipped(all.filter((f) => photoProblem(f)).map((f) => `${f.name}: ${photoProblem(f)}`));
  };
  const send = async () => {
    setStep('sending');
    setError('');
    try {
      const r = await addMomentPhotos(album.id, files, { agree: !album.agreed, family: askFamily }, setProgress);
      setResult({ waiting: r.waiting, failed: r.progress.failed });
      setStep('done');
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The photos couldn’t be sent. Try again.');
      setStep('pick');
    }
  };
  const next = () => (album.agreed && !askFamily ? send() : setStep('terms'));
  const added = result ? (progress?.total ?? 0) - result.failed.length : 0;
  return (
    <div className={s.mask} role="dialog" aria-modal="true" aria-label="Add photos">
      <div className={s.sheet}>
        <div className={s.sheetHead}>
          <strong className={p.cardTitle}>{step === 'terms' ? 'Before You Share' : step === 'done' ? 'Sent' : 'Add to This Album'}</strong>
          {step !== 'sending' && (
            <button type="button" className={s.close} onClick={onClose} aria-label="Close">
              ✕
            </button>
          )}
        </div>
        {step === 'pick' && (
          <>
            <p className={p.muted}>
              Adding to <b>{album.name}</b> only. {album.review ? `${album.by} reviews them before others see them.` : 'They show right away.'}
            </p>
            <input className={p.input} type="file" multiple accept={Object.keys(PHOTO_TYPES).join(',')} onChange={(e) => pick(e.target.files)} aria-label="Choose photos" />
            <span className={p.small}>JPEG, PNG or WebP, up to 30 MB each. Location data is removed before they leave your device.</span>
            {skipped.length > 0 && <ul className={s.files}>{skipped.map((x) => <li key={x}>{x}</li>)}</ul>}
            {error && <span className={p.error}>{error}</span>}
            <div className={p.row}>
              <span className={p.spacer} />
              <button type="button" className={p.secondary} onClick={onClose}>
                Cancel
              </button>
              <button type="button" className={p.primary} disabled={!files.length} onClick={next}>
                {files.length ? `Continue with ${files.length} Photo${files.length === 1 ? '' : 's'}` : 'Continue'}
              </button>
            </div>
          </>
        )}
        {step === 'terms' && (
          <>
            {!album.agreed &&
              TERMS.map((t, i) => (
                <label key={t} className={s.check}>
                  <input type="checkbox" checked={ticks[i]} onChange={(e) => setTicks(ticks.map((x, j) => (j === i ? e.target.checked : x)))} />
                  {t}
                </label>
              ))}
            {askFamily && (
              <label className={s.check}>
                <input type="checkbox" checked={family} onChange={(e) => setFamily(e.target.checked)} />
                {FAMILY}
              </label>
            )}
            <span className={p.small}>You keep the copyright, and you can ask the host to remove your photos at any time.</span>
            <div className={p.row}>
              <span className={p.spacer} />
              <button type="button" className={p.secondary} onClick={() => setStep('pick')}>
                Back
              </button>
              <button type="button" className={p.primary} disabled={(!album.agreed && !ticks.every(Boolean)) || (askFamily && !family)} onClick={send}>
                Agree and Send
              </button>
            </div>
          </>
        )}
        {step === 'sending' && <p className={p.muted}>{progress ? `Sending ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…` : 'Preparing your photos…'} Keep this page open.</p>}
        {step === 'done' && result && (
          <>
            <p className={p.muted}>
              {added ? (result.waiting ? `${added} sent to ${album.by}. They show once the host approves them.` : `${added} added to the album.`) : 'None of the photos could be added.'}
            </p>
            {result.failed.length > 0 && <ul className={s.files}>{result.failed.map((f) => <li key={f.name}>{`${f.name}: ${f.error}`}</li>)}</ul>}
            <div className={p.row}>
              <span className={p.spacer} />
              <button type="button" className={p.primary} onClick={onClose}>
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
