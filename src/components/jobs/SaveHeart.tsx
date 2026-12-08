'use client';

import type { MouseEvent } from 'react';
import c from './jobs.module.css';

/** The heart: saves the role on this device (a click doesn't open the card). */
export function SaveHeart({ title, saved, onSave, className = '' }: { title: string; saved: boolean; onSave: () => void; className?: string }) {
  return (
    <button
      type="button"
      className={`${c.heart} ${saved ? c.heartOn : ''} ${className}`}
      aria-label={saved ? `Remove ${title} from saved jobs` : `Save ${title}`}
      aria-pressed={saved}
      onClick={(e: MouseEvent) => {
        e.stopPropagation();
        onSave();
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
        <path d="M12 20.5 4.2 12.9A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 7.8 6.3z" />
      </svg>
    </button>
  );
}
