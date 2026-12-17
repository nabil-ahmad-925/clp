/* eslint-disable @next/next/no-img-element -- presigned album photos */
'use client';

import { canDownload } from '@/content/momentDownloads';
import type { MomentPhoto } from '@/content/moments';
import d from './downloads.module.css';
import al from './album.module.css';
import s from './moments.module.css';

type Props = { photo: MomentPhoto; n: number; picked: boolean; /** The member's name, marked on others' photos (the design's watermarked previews). */ mark: string; onOpen: () => void; onPick: () => void };

/** A photo on the album (the design's tile): opens the viewer; one they added says so and has its pick for Download; others carry the member's name. */
export default function PhotoTile({ photo, n, picked, mark, onOpen, onPick }: Props) {
  return (
    <div className={d.tile}>
      <button type="button" className={`${s.photo} ${d.open}`} onClick={onOpen} aria-label={`Open photo ${n}`}>
        <img src={photo.thumb} alt="" loading="lazy" />
        {!photo.addedByMe && mark && <span className={al.mark} aria-hidden>{Array.from({ length: 6 }, () => `VIEW ONLY · ${mark.toUpperCase()}`).join('   ')}</span>}
        {photo.addedByMe && <span className={al.you}>✓ You added</span>}
        <span className={s.tileBar}>
          <span>{photo.by}</span>
          <span>♥ {Object.values(photo.reactions).reduce((a, x) => a + x, 0)}</span>
        </span>
        {photo.hiddenByMe && <span className={`${s.tileTag} ${photo.addedByMe ? al.below : ''}`}>Hidden from others</span>}
      </button>
      {canDownload(photo) && (
        <button type="button" className={d.pick} aria-pressed={picked} onClick={onPick} aria-label={`${picked ? 'Unpick' : 'Pick'} photo ${n} to download`}>
          ✓
        </button>
      )}
    </div>
  );
}
