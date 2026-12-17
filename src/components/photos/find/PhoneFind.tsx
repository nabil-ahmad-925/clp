'use client';

import type { FindMode } from '../AlbumTools';
import f from './find.module.css';

/**
 * The design's phone album page ("Album link"): on a phone, big Find Me With a Selfie and Search by Jersey Number
 * buttons over the photos, with the note on selfies and family albums. Hidden on wider screens (the chips do it there).
 */
export default function PhoneFind({ onMode }: { onMode: (mode: FindMode) => void }) {
  return (
    <div className={f.phone}>
      <button type="button" className={f.primary} onClick={() => onMode('selfie')}>
        Find Me With a Selfie
      </button>
      <button type="button" className={f.secondary} onClick={() => onMode('jersey')}>
        Search by Jersey Number
      </button>
      <p className={f.phoneNote}>
        Selfies are compared once and deleted. Family albums for under-18s open only for their families.
      </p>
    </div>
  );
}
