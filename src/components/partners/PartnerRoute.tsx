'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PARTNERSHIPS_HREF, fetchPartnerPage, type PartnerPageResponse } from '@/content/partnerPages';
import PartnerPageView from './PartnerPageView';
import { inPreviewFrame, usePreviewDraft } from './page/usePreviewDraft';
import s from './partnerPage.module.css';

type State = { key: string; data?: PartnerPageResponse; error?: string; missing?: boolean };

/**
 * /partner/?p=<slug>[&preview=<token>]: a CLP Partner's page, fetched in the browser (the site is a static export and
 * pages go live from the admin). One that isn't available (none, not live, or no slug) opens the Partnerships page.
 */
export default function PartnerRoute() {
  const params = useSearchParams();
  const router = useRouter();
  const slug = params.get('p') ?? '';
  const preview = params.get('preview');
  const key = `${slug}|${preview ?? ''}`;
  const [state, setState] = useState<State>({ key: '' });
  // My Page's preview frame: the page with the editor's unsaved edits.
  const [framed] = useState(() => inPreviewFrame(preview, params.get('embed')));
  const shown = usePreviewDraft(state.key === key ? state.data : undefined, framed);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetchPartnerPage(slug, preview).then(
      (data) => {
        if (!active) return;
        setState({ key, data });
        document.title = `${data.page.name} - Compete Like Pros™`;
      },
      (err) => active && setState({ key, missing: err?.status === 404, error: err instanceof Error ? err.message : 'Could not load this page.' }),
    );
    return () => {
      active = false;
    };
  }, [slug, preview, key]);

  const missing = !slug || (state.key === key && Boolean(state.missing));
  useEffect(() => {
    if (missing) router.replace(PARTNERSHIPS_HREF);
  }, [missing, router]);

  if (shown) return <PartnerPageView data={shown} />;
  if (!missing && state.key === key && state.error) {
    return (
      <div className={s.state} data-header-tone="dark">
        <p>{state.error}</p>
        <button type="button" className={`${s.btn} ${s.btnDark}`} onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }
  return (
    <div data-header-tone="light">
      <div style={{ height: 420, background: '#0a0a0a' }} />
      <div className={s.wrap} style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 48, paddingBottom: 120 }}>
        <div className={s.skeleton} style={{ height: 44, width: '60%' }} />
        <div className={s.skeleton} style={{ height: 220 }} />
      </div>
    </div>
  );
}
