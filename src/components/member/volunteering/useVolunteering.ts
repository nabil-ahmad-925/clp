'use client';

import { useState } from 'react';
import { moreListings, queryListings, type ListingsResult } from '@/content/listings';
import { VOLUNTEER_TAGS } from '@/content/volunteer';
import { useMemberLoad } from '../useMemberLoad';

/** Volunteering & Open Play: the directory Volunteering lives in (widget 48). */
export const VOLUNTEER_WIDGET = 48;
const PAGE = 20;
const GROUPS = [VOLUNTEER_TAGS];

const firstPage = () => queryListings(VOLUNTEER_WIDGET, GROUPS, [], PAGE, { sort: 'soonest' });

/** The open volunteering listings, page by page from the listings API (the same ones the directory shows). */
export function useVolunteering() {
  const { data, setData, error, retry } = useMemberLoad<ListingsResult>(firstPage);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState('');
  const more = async () => {
    if (!data?.nextCursor || loadingMore) return;
    setLoadingMore(true);
    setMoreError('');
    try {
      setData(await moreListings(VOLUNTEER_WIDGET, GROUPS, data, PAGE, { sort: 'soonest' }));
    } catch {
      setMoreError('Couldn’t load more. Try again.');
    } finally {
      setLoadingMore(false);
    }
  };
  return { data, error, retry, more, loadingMore, moreError };
}
