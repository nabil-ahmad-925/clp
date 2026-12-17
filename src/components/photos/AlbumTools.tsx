'use client';

import type { PhotoShow } from '@/content/albums';
import JerseyCard from './find/JerseyCard';
import SelfieCard from './find/SelfieCard';
import f from './find/find.module.css';
import c from './PhotoCard.module.css';

/** How the album is looked through: browsing its tabs, a selfie, a jersey number, or its videos (the design's chips). */
export type FindMode = 'browse' | 'selfie' | 'jersey' | 'videos';

/** The album filters the API offers (the design's All photos, Free, and its prints). */
const FILTERS: [PhotoShow, string][] = [
  ['all', 'All photos'],
  ['free', 'Free'],
  ['prints', 'Prints & Products'],
];
const FINDS: [Exclude<FindMode, 'browse'>, string][] = [
  ['selfie', 'Find Me With a Selfie'],
  ['jersey', 'Jersey Number'],
  ['videos', 'Videos'],
];

type Props = {
  show: PhotoShow;
  mode: FindMode;
  number: string;
  family: boolean;
  onShow: (show: PhotoShow) => void;
  onMode: (mode: FindMode) => void;
  onNumber: (number: string) => void;
};

/** The chips over an album's photos (its tabs, then the ways to find yourself) and the card of the chosen way. */
export default function AlbumTools({ show, mode, number, family, onShow, onMode, onNumber }: Props) {
  return (
    <>
      <div className={c.chips} role="group" aria-label="Show">
        {FILTERS.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={mode === 'browse' && show === v} onClick={() => onShow(v)}>
            {label}
          </button>
        ))}
        {FINDS.map(([v, label]) => (
          // On a phone the big find buttons (PhoneFind) stand for these two while browsing.
          <button key={v} type="button" className={mode === 'browse' && v !== 'videos' ? f.phoneTwin : undefined} aria-pressed={mode === v} onClick={() => onMode(v)}>
            {label}
          </button>
        ))}
      </div>
      {mode === 'selfie' && <SelfieCard family={family} />}
      {mode === 'jersey' && <JerseyCard number={number} onSearch={onNumber} />}
    </>
  );
}
