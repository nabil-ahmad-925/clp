'use client';

import { useCallback, useEffect, useState } from 'react';
import type { BrandKit } from '@/content/partnerSession';
import type { StudioBrand } from '../useStudio';
import { imageDataUrl, SAMPLE_LOGO } from '../useStudio';
import { previewAsOf, tellAdmin, type PreviewAs } from './previewKit';

const EMPTY_KIT: BrandKit = { colors: [], logos: [], locked: false, manager: '', fonts: [], patterns: [], places: [], phrases: [] };
const DEFAULT_COLOR = '#0B2A5B';

/**
 * The brand the preview shows: the partner the admin picked (their kit, sent by message from the frame's parent only),
 * or none. Logos and colors picked in the preview live only on this page; an upload stays in this tab.
 */
export function usePreviewBrand(): StudioBrand & { as: PreviewAs | null } {
  const [as, setAs] = useState<PreviewAs | null>(null);
  const [logo, setLogo] = useState('');
  const [color, setColor] = useState('');
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== window.parent || window.parent === window) return;
      const got = previewAsOf(e.data);
      if (got) setAs(got);
    };
    window.addEventListener('message', on);
    tellAdmin('ready');
    return () => window.removeEventListener('message', on);
  }, []);
  const kit = as?.kit ?? EMPTY_KIT;
  const upload = useCallback((file: File) => imageDataUrl(file), []);
  const trySample = useCallback(() => (setLogo(SAMPLE_LOGO), setColor('#111111')), []);
  return {
    as,
    user: null,
    partner: false,
    name: as?.name ?? '',
    kit,
    logo: logo || kit.logos[0]?.src || '',
    color: color || kit.colors[0] || DEFAULT_COLOR,
    setLogo,
    setColor,
    upload,
    trySample,
    loading: false,
  };
}
