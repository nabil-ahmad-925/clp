'use client';

import { useEffect, useState } from 'react';
import { COUNTS_MESSAGE, isEditorOrigin, readDraft } from '@/content/pagePreview';
import type { PartnerPageResponse } from '@/content/partnerPages';

/** In My Page's preview frame: a preview link (`&preview=`), with `&embed=1`, inside another page. */
export const inPreviewFrame = (preview: string | null, embed: string | null) => typeof window !== 'undefined' && Boolean(preview) && embed === '1' && window.parent !== window;

/**
 * My Page's live preview: the page with the editor's unsaved edits (posted by the frame's parent, checked field by
 * field). Only in the preview frame, opened with a link the API found valid: anywhere else the page is the saved one.
 */
export function usePreviewDraft(data: PartnerPageResponse | undefined, framed: boolean): PartnerPageResponse | undefined {
  const [draft, setDraft] = useState<Partial<PartnerPageResponse['page']> | null>(null);
  useEffect(() => {
    if (!framed) return;
    const take = (e: MessageEvent) => {
      // Only CLP's admin around the frame: another site framing a preview link can't change what it shows.
      if (e.source !== window.parent || !isEditorOrigin(e.origin, window.location.origin)) return;
      const next = readDraft(e.data);
      if (next) setDraft(next);
    };
    window.addEventListener('message', take);
    // The editor sends the draft once it hears the frame is ready.
    window.parent.postMessage({ type: COUNTS_MESSAGE, ready: true }, '*');
    return () => window.removeEventListener('message', take);
  }, [framed]);
  if (!data || !draft || !data.page.previewLink) return data;
  return { ...data, page: { ...data.page, ...draft } };
}

/** Sends the page's tab counts to the editor (only in the preview frame; counts carry nothing private). */
export function postTabCounts(counts: Record<string, number>) {
  const params = new URLSearchParams(window.location.search);
  if (!inPreviewFrame(params.get('preview'), params.get('embed'))) return;
  window.parent.postMessage({ type: COUNTS_MESSAGE, counts }, '*');
}
