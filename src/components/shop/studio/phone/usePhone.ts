'use client';

import { useSyncExternalStore } from 'react';

/**
 * A phone: narrow, or a touch screen held sideways (short). Tablets and computers are wider and taller, so the studio
 * opens there. Follows rotation and resizing.
 */
const PHONE = '(max-width: 599px), (pointer: coarse) and (max-height: 599px)';

const subscribe = (fn: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener('change', fn);
  return () => m.removeEventListener('change', fn);
};

export const usePhone = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
