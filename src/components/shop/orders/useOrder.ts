'use client';

import { useEffect, useState } from 'react';
import type { BulkRequest } from '@/content/bulk';
import { PartnerApiError } from '@/content/partnerPages';
import { loadRequest } from '@/content/wsOrdersApi';

/** One of their requests by id (an order's page, a reorder): undefined while it loads, null when it isn't theirs. */
export function useOrder(partner: boolean, ready: boolean, id: string) {
  const [r, setR] = useState<BulkRequest | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!ready || !id) return;
    let live = true;
    loadRequest(partner, id).then(
      (x) => live && (setR(x), setFailed(false)),
      // Not theirs (or gone) reads as not found; anything else can be tried again.
      (err) => live && (err instanceof PartnerApiError && err.status === 404 ? (setR(null), setFailed(false)) : setFailed(true)),
    );
    return () => {
      live = false;
    };
  }, [partner, ready, id, attempt]);
  useEffect(() => {
    const again = () => document.visibilityState === 'visible' && setAttempt((n) => n + 1);
    document.addEventListener('visibilitychange', again);
    return () => document.removeEventListener('visibilitychange', again);
  }, []);
  return { r, failed, retry: () => (setFailed(false), setAttempt((n) => n + 1)) };
}
