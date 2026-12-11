'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CareersError, fetchCareers, type CareersPage, type CareersSettings } from '@/content/careers';
import { ADMIN_URL } from '@/content/partnerPages';
import CareersView from './CareersView';
import type { Lang } from './careersWords';
import s from './careers.module.css';

type State = { slug: string; data?: CareersPage; error?: string; missing?: boolean };

/** Who may send a draft to preview: the admin (and, on a local site, the local admin). */
const mayPreview = (origin: string) => origin === ADMIN_URL || (location.hostname === 'localhost' && /^http:\/\/localhost:\d+$/.test(origin));

/**
 * /careers/?p=<slug>[&lang=es][&embed=1][&draft=1]: a partner's careers page, read in the browser (the site is a static
 * export, as partner pages are). `embed`: inside the partner's own site (careers.js), no CLP header or footer, its
 * height sent to the parent. `draft`: the admin's live preview, which sends unsaved settings (nothing is saved here).
 */
export default function CareersRoute() {
  const params = useSearchParams();
  const slug = params.get('p') ?? '';
  const embed = params.get('embed') === '1';
  const draftMode = params.get('draft') === '1';
  const [state, setState] = useState<State>({ slug: '' });
  const [draft, setDraft] = useState<CareersSettings | null>(null);
  const [lang, setLang] = useState<Lang>(params.get('lang') === 'es' ? 'es' : 'en');

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetchCareers(slug).then(
      (data) => active && (setState({ slug, data }), (document.title = `Careers at ${data.partner.name} - Compete Like Pros™`)),
      (err) => active && setState({ slug, error: err instanceof Error ? err.message : 'This careers page couldn’t load.', missing: err instanceof CareersError && err.status === 404 }),
    );
    return () => {
      active = false;
    };
  }, [slug]);

  // Embedded or previewed: no CLP header and footer, and the parent learns the page's height.
  useEffect(() => {
    if (!embed && !draftMode) return;
    document.documentElement.dataset.embed = '1';
    const send = () => window.parent.postMessage({ type: 'clp-careers-height', height: document.documentElement.scrollHeight }, '*');
    const watch = new ResizeObserver(send);
    watch.observe(document.body);
    return () => {
      watch.disconnect();
      delete document.documentElement.dataset.embed;
    };
  }, [embed, draftMode]);

  // The admin's preview: unsaved settings arrive by message, only from the admin.
  useEffect(() => {
    if (!draftMode) return;
    const take = (e: MessageEvent) => {
      if (!mayPreview(e.origin) || e.data?.type !== 'clp-careers-draft') return;
      setDraft(e.data.careers as CareersSettings);
      if (e.data.lang === 'es' || e.data.lang === 'en') setLang(e.data.lang);
    };
    window.addEventListener('message', take);
    window.parent.postMessage({ type: 'clp-careers-ready' }, '*');
    return () => window.removeEventListener('message', take);
  }, [draftMode]);

  const data = state.slug === slug ? state.data : undefined;
  if (!slug || (state.slug === slug && state.missing)) return <div className={s.message}>This careers page isn’t available.</div>;
  if (state.slug === slug && state.error) return <div className={s.message} role="alert">{state.error}</div>;
  if (!data) return <div className={s.loading} role="status" aria-busy="true" aria-label="Loading" />;
  const careers = draft ? { ...draft, quotes: data.careers.quotes } : data.careers;
  // The admin's preview draws it as embedded (no CLP header space; roles open in a new tab).
  return <CareersView page={{ ...data, careers }} lang={careers.spanish ? lang : 'en'} onLang={setLang} embed={embed || draftMode} />;
}
