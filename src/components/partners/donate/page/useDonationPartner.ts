'use client';

import { useEffect, useState } from 'react';
import { fetchPartnerPage, type PartnerPageData } from '@/content/partnerPages';

type State = { slug: string; page?: PartnerPageData; error?: string };

/** The partner a donation is for, by their page address: still loading, found (they may not take donations), or an error. */
export function useDonationPartner(slug: string) {
  const [state, setState] = useState<State>({ slug: '' });
  useEffect(() => {
    if (!slug) return;
    let live = true;
    fetchPartnerPage(slug).then(
      ({ page }) => live && setState({ slug, page }),
      // Not found reads as a partner without donations: the same "not available" answer.
      (err) => live && setState({ slug, error: err?.status === 404 ? '' : err instanceof Error ? err.message : 'Could not load this page.' }),
    );
    return () => {
      live = false;
    };
  }, [slug]);
  const current = state.slug === slug ? state : undefined;
  return { loading: Boolean(slug) && !current, page: current?.page ?? null, error: current?.error ?? '' };
}
