'use client';

import { useCallback, useEffect, useState } from 'react';
import { partnerTypeId } from '@/content/partnerPages';
import { fetchFreeTimes, fetchVenue, type FreeTimes, type Venue } from '@/content/venue';

/** The account types with spaces or party packages (the API's SPACE_TYPES and PARTY_TYPES). */
const TYPES = ['facility', 'club'];

/** A partner's spaces and packages for its page; null while they load, when there are none or without an answer. */
export function useVenue(slug: string, type?: string | null) {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [n, setN] = useState(0);
  const has = TYPES.includes(partnerTypeId(type));
  useEffect(() => {
    if (!has) return;
    let live = true;
    fetchVenue(slug).then(
      (v) => live && setVenue(v),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [slug, has, n]);
  return { venue: has && venue?.partner.slug === slug ? venue : null, reload: useCallback(() => setN((x) => x + 1), []) };
}

export type FreeState = { loading: boolean; answer: FreeTimes | null; error: string; reload: () => void };

/** The smart times of one day, for a package or for a space and its hours; read again when one was just taken. */
export function useFreeTimes(slug: string, date: string, packageId: string, spaceId: string, hours: number): FreeState {
  const [n, setN] = useState(0);
  const [state, setState] = useState<{ key: string; answer: FreeTimes | null; error: string }>({ key: '', answer: null, error: '' });
  const key = date ? [slug, date, packageId, spaceId, hours, n].join('|') : '';
  useEffect(() => {
    if (!key) return;
    let live = true;
    fetchFreeTimes(slug, date, packageId ? { package: packageId } : { space: spaceId, hours }).then(
      (answer) => live && setState({ key, answer, error: '' }),
      (err) => live && setState({ key, answer: null, error: err instanceof Error ? err.message : 'Could not load the times.' }),
    );
    return () => {
      live = false;
    };
  }, [key, slug, date, packageId, spaceId, hours]);
  const ready = state.key === key;
  return { loading: Boolean(key) && !ready, answer: ready ? state.answer : null, error: ready ? state.error : '', reload: useCallback(() => setN((x) => x + 1), []) };
}
