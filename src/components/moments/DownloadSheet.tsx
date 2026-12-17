/* eslint-disable @next/next/no-img-element -- presigned album photo */
'use client';

import { useState } from 'react';
import { downloadPhotos, type DownloadProgress } from '@/content/momentDownloads';
import p from '../people/people.module.css';
import d from './downloads.module.css';
import s from './moments.module.css';

type Props = {
  albumId: string;
  /** The photos to download: one (from the viewer, with its thumbnail) or those picked on the album. */
  photos: { id: string; thumb?: string; by?: string }[];
  onClose: () => void;
  /** Every photo was tried (the picked ones can be cleared). */
  onDone?: () => void;
};

/**
 * The design's download sheet: what they get (the original, for personal use) and that the download is logged with
 * their name, which also goes into the file. Downloads one at a time; closes only by its buttons or ✕, never while
 * downloading.
 */
export default function DownloadSheet({ albumId, photos, onClose, onDone }: Props) {
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [step, setStep] = useState<'ask' | 'sending' | 'done'>('ask');
  const many = photos.length > 1;
  const one = photos[0];
  const start = async () => {
    setStep('sending');
    await downloadPhotos(albumId, photos.map((x) => x.id), setProgress);
    setStep('done');
    onDone?.();
  };
  const saved = progress ? progress.done - progress.failed.length : 0;
  const title = step === 'done' ? 'Downloaded' : many ? `Download ${photos.length} Photos` : 'Download This Photo';
  return (
    <div className={`${s.mask} ${d.over}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className={s.sheet}>
        <div className={s.sheetHead}>
          <strong className={p.cardTitle}>{title}</strong>
          {step !== 'sending' && (
            <button type="button" className={s.close} onClick={onClose} aria-label="Close">
              ✕
            </button>
          )}
        </div>
        {step === 'ask' && (
          <>
            {many ? (
              <p className={p.muted}>All {photos.length} are yours to download, photos you added or tagged yourself or your kids in. Each one downloads as its original, at full quality.</p>
            ) : (
              <div className={d.one}>
                {one?.thumb && <img src={one.thumb} alt="" />}
                <span className={p.muted}>This photo is yours to download. It downloads as the original, at full quality.</span>
              </div>
            )}
            <div className={d.logged}>
              We log every download with your name and the time, and the host can see it. Your name also goes into the file’s details, so copies can be traced. For personal use only.
            </div>
            {many && <span className={p.small}>Your browser may ask you to allow several downloads. Choose Allow.</span>}
            <div className={p.row}>
              <span className={p.spacer} />
              <button type="button" className={p.secondary} onClick={onClose}>
                Cancel
              </button>
              <button type="button" className={p.primary} onClick={() => void start()}>
                {many ? `Download ${photos.length} Originals` : 'Download Original'}
              </button>
            </div>
          </>
        )}
        {step === 'sending' && <p className={p.muted}>{progress ? `Downloading ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…` : 'Getting your photos ready…'} Keep this page open.</p>}
        {step === 'done' && progress && (
          <>
            <p className={p.muted}>{saved ? `${saved} saved to your device. The host can see ${saved === 1 ? 'this download' : 'these downloads'} in their log.` : 'None of the photos could be downloaded.'}</p>
            {progress.failed.length > 0 && (
              <ul className={s.files}>
                {[...new Set(progress.failed.map((f) => f.error))].map((e) => (
                  <li key={e}>{`${progress.failed.filter((f) => f.error === e).length} not downloaded: ${e}`}</li>
                ))}
              </ul>
            )}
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
