'use client';

import type { MouseEvent } from 'react';
import { MAX_SAVED, addSaved, removeSaved, useSavedIds, type SavedKind } from './savedStore';
import { showNote } from './noteStore';
import { useSavedView } from './SavedScope';
import s from './saved.module.css';

/** What a kind's note calls one ("Listing saved", "Article saved"). */
const NOUN: Record<SavedKind, string> = { listings: 'Listing', articles: 'Article', jobs: 'Job' };

/**
 * The heart on a card's photo (top right): saves it on this device, or takes it out. A click never opens the card. The
 * note after it offers Undo, or View Saved inside a directory with a Saved view (SavedScope).
 */
export default function SavedHeart({ kind, id, title, className = '' }: { kind: SavedKind; id: string; title: string; className?: string }) {
  const saved = useSavedIds(kind).includes(id);
  const view = useSavedView();
  const toggle = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saved) {
      removeSaved(kind, [id]);
      showNote({ text: `Removed from saved`, undo: { kind, id } });
    } else if (addSaved(kind, id)) showNote({ text: `${NOUN[kind]} saved`, view });
    else showNote({ text: `You can save up to ${MAX_SAVED}. Remove some to save more.` });
  };
  return (
    <button
      type="button"
      className={`${s.heart} ${saved ? s.heartOn : ''} ${className}`}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      aria-pressed={saved}
      onClick={toggle}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
        <path d="M12 20.5 4.2 12.9A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 7.8 6.3z" />
      </svg>
    </button>
  );
}
