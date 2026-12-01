'use client';

import { useState } from 'react';
import type { MemberPage } from '@/content/member';
import { useMemberLoad } from './useMemberLoad';

/**
 * A My Account list read page by page from the API (never all at once): the first page on open, then Show More adds
 * the next. A failed Show More keeps what's shown and says so.
 */
export function useMemberPages<T>(fetchPage: (cursor?: string | null) => Promise<MemberPage<T>>) {
  const first = useMemberLoad(() => fetchPage(null));
  const [extra, setExtra] = useState<{ items: T[]; next: string | null } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState('');

  const items = first.data ? [...first.data.items, ...(extra?.items ?? [])] : null;
  const next = extra ? extra.next : (first.data?.next ?? null);

  const more = async () => {
    if (!next || loadingMore) return;
    setLoadingMore(true);
    setMoreError('');
    try {
      const page = await fetchPage(next);
      setExtra((e) => ({ items: [...(e?.items ?? []), ...page.items], next: page.next }));
    } catch (err) {
      setMoreError(err instanceof Error ? err.message : 'Couldn’t load more. Try again.');
    } finally {
      setLoadingMore(false);
    }
  };
  const retry = () => {
    setExtra(null);
    setMoreError('');
    first.retry();
  };
  return { items, next, more, loadingMore, moreError, error: first.error, retry };
}
