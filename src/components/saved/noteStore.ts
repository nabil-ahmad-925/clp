'use client';

import { useSyncExternalStore } from 'react';
import type { SavedKind } from './savedStore';

/**
 * The note after a heart (one for the whole site, shown by SavedNote): "Saved" with View Saved (when the card's
 * directory has a Saved view), "Removed" with Undo, or why nothing was saved (the kind is full).
 */
export type Note = { text: string; n: number; undo?: { kind: SavedKind; id: string }; view?: () => void };
let note: Note = { text: '', n: 0 };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

export function showNote(next: Omit<Note, 'n'>) {
  note = { ...next, n: note.n + 1 };
  emit();
}

/** Hides note `n` (not a newer one that replaced it). */
export function hideNote(n = note.n) {
  if (note.n !== n || !note.text) return;
  note = { text: '', n };
  emit();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

const EMPTY: Note = { text: '', n: 0 };
export const useNote = () => useSyncExternalStore(subscribe, () => note, () => EMPTY);
