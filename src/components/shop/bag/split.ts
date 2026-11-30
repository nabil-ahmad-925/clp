'use client';

import { useSyncExternalStore } from 'react';

/**
 * How several quote requests ship (the design's v19 drawer: Ship together, or Ship each when ready), chosen in the
 * drawer and carried to checkout and each request. This browser only (storage blocked: this page).
 */
export type Split = 'together' | 'each';
const KEY = 'clp-wholesale-bag-split';
const EVENT = 'clp-wholesale-bag-split-change';
let memory: Split | null = null;

const read = (): Split => {
  if (memory) return memory;
  try {
    return localStorage.getItem(KEY) === 'each' ? 'each' : 'together';
  } catch {
    return 'together';
  }
};
export function setSplit(v: Split) {
  try {
    localStorage.setItem(KEY, v);
    memory = null;
  } catch {
    memory = v;
  }
  window.dispatchEvent(new Event(EVENT));
}
export function useSplit() {
  return useSyncExternalStore(
    (fn) => {
      window.addEventListener(EVENT, fn);
      return () => window.removeEventListener(EVENT, fn);
    },
    read,
    () => 'together' as Split,
  );
}
export const SPLIT_WORDS: Record<Split, string> = { together: 'Ship together (one date, with the slowest item)', each: 'Ship each when ready' };
