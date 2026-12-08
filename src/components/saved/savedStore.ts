'use client';

import { useSyncExternalStore } from 'react';

/**
 * What this device saved with the hearts: listings (experiences, resources, facilities, services) by id, Updates &
 * News articles by slug, jobs by id. Each kind is one list in localStorage (jobs keep the key they always had, so
 * roles saved before stay saved). A directory's Saved sends its kind's ids to its own list endpoint (&ids=, &slugs=),
 * which filters, sorts and pages them as any other filter. Every tab follows a change.
 */
export type SavedKind = 'listings' | 'articles' | 'jobs';
const KEYS: Record<SavedKind, string> = { listings: 'clp-saved-listings', articles: 'clp-saved-articles', jobs: 'clp-saved-jobs' };
const EVENT = 'clp-saved';
/** The list endpoints take at most 100 ids (DynamoDB's IN; jobs read more, but one rule reads simpler). */
export const MAX_SAVED = 100;

// The last write of each kind, for when storage is blocked (saved for this visit only).
const memory: Record<SavedKind, string> = { listings: '', articles: '', jobs: '' };

const raw = (kind: SavedKind) => {
  try {
    return localStorage.getItem(KEYS[kind]) ?? '';
  } catch {
    return memory[kind];
  }
};

// One parse per stored text, so every render of a kind gets the same array.
const parsed = new Map<string, string[]>();
function idsOf(text: string): string[] {
  const hit = parsed.get(text);
  if (hit) return hit;
  let ids: string[] = [];
  try {
    const v: unknown = JSON.parse(text || '[]');
    ids = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    // A broken value reads as nothing saved.
  }
  parsed.set(text, ids);
  return ids;
}

export const savedIds = (kind: SavedKind) => idsOf(raw(kind));

function write(kind: SavedKind, ids: string[]) {
  memory[kind] = ids.length ? JSON.stringify(ids) : '';
  try {
    if (memory[kind]) localStorage.setItem(KEYS[kind], memory[kind]);
    else localStorage.removeItem(KEYS[kind]);
  } catch {
    // Storage blocked: `memory` keeps it for this visit.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Saves `id` (false when the kind is full: nothing changes). */
export function addSaved(kind: SavedKind, id: string) {
  const ids = savedIds(kind);
  if (ids.includes(id)) return true;
  if (ids.length >= MAX_SAVED) return false;
  write(kind, [...ids, id]);
  return true;
}

export const removeSaved = (kind: SavedKind, gone: string[]) => write(kind, savedIds(kind).filter((x) => !gone.includes(x)));

function subscribe(fn: () => void) {
  const storage = (e: StorageEvent) => (e.key === null || Object.values(KEYS).includes(e.key)) && fn();
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', storage);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('storage', storage);
  };
}

const NONE: string[] = [];

/** A kind's saved ids, following changes in any tab ([] while the page is built). */
export function useSavedIds(kind: SavedKind): string[] {
  return useSyncExternalStore(subscribe, () => savedIds(kind), () => NONE);
}

/** A kind's saved ids and their changes, for a list that keeps its own note (Jobs). */
export function useSaved(kind: SavedKind) {
  const ids = useSavedIds(kind);
  return {
    ids,
    has: (id: string) => ids.includes(id),
    /** false when the kind is full (nothing saved). */
    add: (id: string) => addSaved(kind, id),
    remove: (id: string) => removeSaved(kind, [id]),
    drop: (gone: string[]) => removeSaved(kind, gone),
  };
}
