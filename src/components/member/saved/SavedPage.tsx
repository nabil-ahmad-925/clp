'use client';

import Link from 'next/link';
import { useState } from 'react';
import { fetchConsent, saveConsent } from '@/content/member';
import { partnerHref } from '@/content/partnerPages';
import { LoadError, PageHead, SkeletonRows, useToast } from '../parts';
import p from '../page.module.css';
import { useMemberLoad } from '../useMemberLoad';
import v from './saved.module.css';

const initials = (name: string) =>
  name
    .replace(/[^A-Za-z ]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

/**
 * Saved Partners (T310): the partners the member subscribes to, from the same subscriptions as Contact & Consent (one
 * home for them). Unsubscribe ends that subscription, as the switch there does.
 */
export default function SavedPage() {
  const { data, setData, error, retry } = useMemberLoad(fetchConsent);
  const [busy, setBusy] = useState('');
  const toast = useToast();
  const saved = data?.partners.filter((pt) => pt.on) ?? null;

  const unsubscribe = async (partnerId: string, name: string) => {
    setBusy(partnerId);
    try {
      setData(await saveConsent({ partnerId, on: false }));
      toast.show(`Unsubscribed from ${name} · turn it back on in Contact & Consent`);
    } catch (err) {
      toast.show(err instanceof Error ? err.message : 'Couldn’t unsubscribe. Try again.');
    } finally {
      setBusy('');
    }
  };

  return (
    <>
      <PageHead title="Saved Partners" sub="Partners you subscribe to. You choose what they can send you." />
      {error && <LoadError message={error} onRetry={retry} />}
      {!error && (
        <div className={p.card} style={{ maxWidth: 860 }}>
          {!saved ? (
            <SkeletonRows rows={3} />
          ) : !saved.length ? (
            <div className={p.empty}>
              <b>No saved partners yet</b>
              Subscribe on a partner’s page to get their sessions, drops and news.
            </div>
          ) : (
            saved.map((pt) => (
              <div key={pt.partnerId} className={p.row}>
                <span className={v.crest} aria-hidden>
                  {initials(pt.name)}
                </span>
                <div className={p.rowText} style={{ flex: 1 }}>
                  <Link href={partnerHref(pt.slug)} className={v.name}>
                    {pt.name}
                  </Link>
                  <span>Subscribed · updates by email{pt.forChild ? ` · for ${pt.forChild}` : ''}</span>
                </div>
                <button type="button" className={p.pill} disabled={busy === pt.partnerId} aria-busy={busy === pt.partnerId || undefined} onClick={() => void unsubscribe(pt.partnerId, pt.name)}>
                  Unsubscribe
                </button>
              </div>
            ))
          )}
        </div>
      )}
      <p className={p.note}>
        What each partner can send you lives in <Link href="/account/consent/">Contact & Consent</Link>.
      </p>
      {toast.node}
    </>
  );
}
