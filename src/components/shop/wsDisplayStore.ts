'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_DISPLAY, type WsDisplay } from '@/content/wsTaxonomy';

/** How the Wholesale cards look (CLP's Brands › Shop Display), as the catalog last said. */
let now: WsDisplay = DEFAULT_DISPLAY;
const listeners = new Set<() => void>();

export function setWsDisplay(next: WsDisplay | undefined) {
  if (!next || JSON.stringify(next) === JSON.stringify(now)) return;
  now = { ...DEFAULT_DISPLAY, ...next };
  listeners.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const useWsDisplay = () => useSyncExternalStore(subscribe, () => now, () => DEFAULT_DISPLAY);
