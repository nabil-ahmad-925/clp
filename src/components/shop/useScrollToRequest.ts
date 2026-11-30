'use client';

import { useEffect } from 'react';

/** A request's place on Quote Requests (the link's #req-<id>). */
export const requestAnchor = (id: string) => `req-${id}`;

/**
 * Opened with #req-<id> (checkout's Track This Order): once the list is there, that request scrolls into view. The
 * list loads after the page, so the browser's own jump to the anchor finds nothing.
 */
export function useScrollToRequest(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    const id = window.location.hash.slice(1);
    if (!id.startsWith('req-')) return;
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, [ready]);
}
