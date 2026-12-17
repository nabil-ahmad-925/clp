'use client';

import { useSyncExternalStore } from 'react';

/**
 * The photos picked in HD on an album (the design's + on a photo), kept for this visit in sessionStorage per album, so
 * opening a photo and coming back keeps them. One store: the album grid, the bar and the photo view read the same.
 * Storage blocked: the picks live in memory for the page.
 */
const EVENT = 'clp-hd-picks';
const key = (albumId: string) => `clp-hd-picks:${albumId}`;
const memory = new Map<string, string>();
const EMPTY: string[] = [];
const parsed = new Map<string, { raw: string; ids: string[] }>();

function readRaw(albumId: string) {
  try {
    return sessionStorage.getItem(key(albumId)) ?? '';
  } catch {
    return memory.get(albumId) ?? '';
  }
}

/** The picked ids (the same array until they change, as useSyncExternalStore needs). */
export function readPicks(albumId: string): string[] {
  const raw = readRaw(albumId);
  const cached = parsed.get(albumId);
  if (cached?.raw === raw) return cached.ids;
  let ids: string[] = EMPTY;
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    ids = Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : EMPTY;
  } catch {
    ids = EMPTY;
  }
  parsed.set(albumId, { raw, ids });
  return ids;
}

export function writePicks(albumId: string, ids: string[]) {
  const raw = ids.length ? JSON.stringify([...new Set(ids)]) : '';
  try {
    if (raw) sessionStorage.setItem(key(albumId), raw);
    else sessionStorage.removeItem(key(albumId));
  } catch {
    memory.set(albumId, raw);
  }
  window.dispatchEvent(new Event(EVENT));
}

export function togglePick(albumId: string, photoId: string) {
  const ids = readPicks(albumId);
  writePicks(albumId, ids.includes(photoId) ? ids.filter((x) => x !== photoId) : [...ids, photoId]);
}

const subscribe = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('storage', fn);
  };
};

/** An album's picks, kept in step with every other reader. */
export function useHdPicks(albumId: string): string[] {
  return useSyncExternalStore(
    subscribe,
    () => readPicks(albumId),
    () => EMPTY,
  );
}
