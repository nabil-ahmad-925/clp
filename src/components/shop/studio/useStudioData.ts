'use client';

import { useEffect, useState } from 'react';
import { loadStudio } from '@/content/wsStudio';
import { forgetMeasures } from './engine/text';
import type { StudioData } from './engine/types';

/**
 * An item's studio from the API (content/wsStudio.ts): null while it loads, `failed` with Retry when it couldn't.
 * Text is measured again once the studio's fonts have loaded (sizes and checks use the real letters).
 */
export function useStudioData(itemId: string) {
  const [data, setData] = useState<StudioData | null>(null);
  const [failed, setFailed] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [, setFonts] = useState(0);
  useEffect(() => {
    let live = true;
    loadStudio(itemId).then(
      (d) => live && (setData(d), setFailed('')),
      (e: Error) => live && setFailed(e.message || 'Could not load the studio.'),
    );
    return () => {
      live = false;
    };
  }, [itemId, attempt]);
  useEffect(() => {
    if (!data || typeof document === 'undefined' || !document.fonts) return;
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      forgetMeasures();
      setFonts((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [data]);
  return { data, failed, retry: () => (setFailed(''), setAttempt((n) => n + 1)) };
}
