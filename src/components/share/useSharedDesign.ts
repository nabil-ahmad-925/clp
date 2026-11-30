'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { PartnerApiError } from '@/content/partnerPages';
import { onPartnerSession, partnerSessionSnapshot, userFromSnapshot } from '@/content/partnerSession';
import { commentShared, openShared, type SharedDesign } from '@/content/wsShare';
import { useHydrated } from '../shop/useHydrated';

/**
 * A shared design's page data (clp-api shared/design-shares.mjs): opened signed in when someone is (their role decides
 * what they see), else by the public link (only "anyone with the link can view"). `need`: sign in, or no access.
 */
type State = { k: 'loading' } | { k: 'ready'; d: SharedDesign } | { k: 'signin' } | { k: 'none'; why: string } | { k: 'error'; why: string };

export function useSharedDesign(token: string) {
  const raw = useSyncExternalStore(onPartnerSession, partnerSessionSnapshot, () => '');
  const user = useMemo(() => userFromSnapshot(raw), [raw]);
  const signedIn = Boolean(user);
  // Who's signed in is known once the page runs here: opening waits for it (else a signed-in viewer is asked to sign in).
  const ready = useHydrated();
  const [state, setState] = useState<State>({ k: 'loading' });
  const load = useCallback(async () => {
    if (!ready) return;
    if (!token) return setState({ k: 'none', why: 'This link is missing its design. Ask for the link again.' });
    setState({ k: 'loading' });
    try {
      setState({ k: 'ready', d: await openShared(token, signedIn) });
    } catch (err) {
      const status = err instanceof PartnerApiError ? err.status : 0;
      if (status === 401 && !signedIn) return setState({ k: 'signin' });
      if (status === 404) return setState(signedIn ? { k: 'none', why: 'This design isn’t shared with your account, or the link was changed. Ask its owner to invite you.' } : { k: 'signin' });
      setState({ k: 'error', why: err instanceof Error ? err.message : 'Something went wrong. Try again.' });
    }
  }, [token, signedIn, ready]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opens the link's design
    void load();
  }, [load]);
  const comment = async (text: string) => {
    if (state.k !== 'ready') return;
    const comments = await commentShared(token, text);
    setState({ k: 'ready', d: { ...state.d, comments } });
  };
  return { state, signedIn, user, retry: load, comment };
}
