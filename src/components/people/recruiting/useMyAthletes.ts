'use client';

import { fetchMyAthletes, type AthleteProfile } from '@/content/myAthletes';
import { useLoad } from '../useLoad';

/** The family's profiles, requests and invites; `put` swaps in a profile the API answered with. */
export function useMyAthletes() {
  const { data, error, reload, set } = useLoad(fetchMyAthletes);
  // The API's answer has no viewedBy: the list keeps the one it loaded.
  const put = (p: AthleteProfile) =>
    set((d) => (d ? { ...d, profiles: d.profiles.some((x) => x.id === p.id) ? d.profiles.map((x) => (x.id === p.id ? { ...p, viewedBy: x.viewedBy } : x)) : [...d.profiles, { ...p, viewedBy: p.viewedBy ?? [] }] } : d));
  return { data, error, reload, put };
}
