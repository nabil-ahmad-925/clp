/* eslint-disable @next/next/no-img-element -- presigned album photos */
'use client';

import { useEffect } from 'react';
import type { MomentPerson, MomentPhoto } from '@/content/moments';
import PhotoSide from './PhotoSide';
import s from './moments.module.css';
import v from './viewer.module.css';

type Props = {
  albumId: string;
  photos: MomentPhoto[];
  index: number;
  album: string;
  /** The member's people to tag in a photo. */
  people: MomentPerson[];
  onIndex: (i: number) => void;
  onPhoto: (p: MomentPhoto, people?: MomentPerson[]) => void;
  onReported: () => void;
  onClose: () => void;
};

/**
 * The design's photo viewer: the photo large with the previous and next of the page (arrow keys too), and beside it its
 * reactions, who's in it, comments, Hide My Child and Report. Closes only by ✕ or Escape.
 */
export default function PhotoViewer({ albumId, photos, index, album, people, onIndex, onPhoto, onReported, onClose }: Props) {
  const photo = photos[index]!;
  const go = (d: number) => onIndex((index + d + photos.length) % photos.length);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // Typing a comment: the arrows move the caret, not the photo.
      if (e.target instanceof Element && e.target.closest('input, textarea')) return;
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onIndex((index + 1) % photos.length);
      else if (e.key === 'ArrowLeft') onIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [index, photos.length, onIndex, onClose]);
  return (
    <div className={s.mask} role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${photos.length}`}>
      <div className={v.viewer}>
        <div className={v.stage}>
          <img src={photo.web} alt={photo.description ?? ''} />
          {photos.length > 1 && (
            <>
              <button type="button" className={`${s.close} ${v.prev}`} onClick={() => go(-1)} aria-label="Previous photo">
                ‹
              </button>
              <button type="button" className={`${s.close} ${v.next}`} onClick={() => go(1)} aria-label="Next photo">
                ›
              </button>
            </>
          )}
          <span className={v.counter}>
            {index + 1} of {photos.length} · {album}
          </span>
        </div>
        <div className={v.panel}>
          <div className={s.sheetHead}>
            <b>{photo.description || 'Photo'}</b>
            <button type="button" className={s.close} onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
          <PhotoSide key={photo.id} albumId={albumId} photo={photo} people={people} onPhoto={onPhoto} onReported={onReported} />
          <span className={v.fine}>For members’ personal use. Moments can’t be sold or licensed, and nobody is paid for them.</span>
        </div>
      </div>
    </div>
  );
}
