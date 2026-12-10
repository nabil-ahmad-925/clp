'use client';

import { fetchMyApplications } from '@/content/people';
import { useLoad } from '../useLoad';

/** The signed-in person's applications (and Open to Offers), loaded on open and again after a change. */
export function useMyApplications() {
  const { data, error, reload, set } = useLoad(fetchMyApplications, 'Your applications couldn’t load. Try again.');
  return { data, error, reload, setData: set };
}
