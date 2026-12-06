'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { licenseCodes, myLicensedArt, onLicenseCodes, serverCodes } from '@/content/wsLicenses';
import { loadStudio } from '@/content/wsStudio';
import { forgetMeasures } from './engine/text';
import { loadLibraryFonts } from './libraryFonts';
import type { Licensed, StudioData } from './engine/types';

/**
 * An item's studio from the API (content/wsStudio.ts): null while it loads, `failed` with Retry when it couldn't.
 * The library's fonts are loaded into the page, and text measured again once they're in (sizes and checks use the
 * real letters).
 */
export function useStudioData(itemId: string, partner = false) {
  const [raw, setData] = useState<StudioData | null>(null);
  // A signed-in partner's own licensed art (and what their invite codes unlock), added to everyone's.
  const codes = useSyncExternalStore(onLicenseCodes, licenseCodes, serverCodes);
  const [mine, setMine] = useState<Licensed[]>([]);
  useEffect(() => {
    if (!partner || !raw) return;
    let live = true;
    myLicensedArt(codes).then(
      (items) => live && setMine(items),
      () => live && setMine([]),
    );
    return () => {
      live = false;
    };
  }, [partner, raw, codes]);
  const data = useMemo(() => {
    if (!raw || !partner || !mine.length) return raw;
    const have = new Set(raw.library.licensed.map((l) => l.id));
    return { ...raw, library: { ...raw.library, licensed: [...raw.library.licensed, ...mine.filter((l) => !have.has(l.id))] } };
  }, [raw, partner, mine]);
  const [failed, setFailed] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [, setFonts] = useState(0);
  useEffect(() => {
    let live = true;
    loadStudio(itemId).then(
      // A product type CLP doesn't decorate (Catalog › Print areas: None) has nothing to design on.
      (d) => live && (d.areas.views.length ? (setData(d), setFailed('')) : setFailed(d.areas.note || 'This item isn’t decorated, so there’s nothing to design on it.')),
      (e: Error) => live && setFailed(e.message || 'Could not load the studio.'),
    );
    return () => {
      live = false;
    };
  }, [itemId, attempt]);
  useEffect(() => {
    if (!raw || typeof document === 'undefined' || !document.fonts) return;
    let live = true;
    // The library's fonts (Google Fonts and CLP's own), then measure again in the real letters.
    loadLibraryFonts(raw.library.fonts).then(() => {
      if (!live) return;
      forgetMeasures();
      setFonts((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [raw]);
  return { data, failed, retry: () => (setFailed(''), setAttempt((n) => n + 1)) };
}
