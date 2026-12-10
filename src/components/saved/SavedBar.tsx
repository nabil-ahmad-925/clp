'use client';

import { LuHeart } from 'react-icons/lu';
import s from './saved.module.css';

/** The Saved pill beside a directory's sort: the heart, "Saved" and how many (it pops on each save). */
export function SavedButton({ count, noun, onClick }: { count: number; noun: string; onClick: () => void }) {
  return (
    <button type="button" className={`${s.savedBtn} ${count ? s.savedBtnOn : ''}`} aria-label={`Saved ${noun}, ${count}`} onClick={onClick}>
      <LuHeart aria-hidden />
      <span className={s.savedLabel}>Saved</span>
      {count > 0 && (
        <span key={count} className={s.savedCount}>
          {count}
        </span>
      )}
    </button>
  );
}

/** The Saved view's heading, in place of the filters: back to all of them, and "Saved <Noun>". */
export function SavedHeading({ noun, onBack }: { noun: string; onBack: () => void }) {
  return (
    <div className={s.savedHead}>
      <button type="button" className={s.savedBack} onClick={onBack}>
        <span className="glyph" aria-hidden>
          ←
        </span>{' '}
        All {noun}
      </button>
      <span className={s.savedTitle}>
        <h2>Saved {noun}</h2>
        <span>Kept on This Device</span>
      </span>
    </div>
  );
}

/** Nothing saved here yet (or none of it matches the search). */
export function SavedEmpty({ noun, onBrowse }: { noun: string; onBrowse: () => void }) {
  return (
    <div className={s.savedEmpty} role="status">
      <span className={s.savedEmptyHeart} aria-hidden>
        <LuHeart />
      </span>
      <strong>No Saved {noun} Yet</strong>
      <span>Tap the heart on any card to keep it here, then come back to it.</span>
      <button type="button" className={s.browse} onClick={onBrowse}>
        Browse {noun}
      </button>
    </div>
  );
}

/** Opening or closing Saved failed (the API busy or down): Try Again, never the other list's cards in its place. */
export function SavedFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={s.savedEmpty} role="alert">
      <strong>Couldn’t Load These</strong>
      <span>The list couldn’t be loaded. Please try again.</span>
      <button type="button" className={s.browse} onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}
