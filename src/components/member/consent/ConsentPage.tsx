'use client';

import type { ConsentChange } from '@/content/member';
import { LoadError, PageHead, SkeletonRows, useToast } from '../parts';
import p from '../page.module.css';
import ConsentRow from './ConsentRow';
import { changeKey, useConsent } from './useConsent';

const day = (iso: string) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

/**
 * Contact & Consent (T314, the design's "Contact & Marketing Consent"): one switch per partner the member shares their
 * email with (off ends that subscription, so the partner's list drops the email), CLP's news by email, and the two text
 * rows (off: CLP can't send texts yet).
 */
export default function ConsentPage() {
  const { data, error, saving, load, flip } = useConsent();
  const toast = useToast();
  const change = async (c: ConsentChange, label: string) => {
    const failed = await flip(c);
    toast.show(failed || `${label} ${c.on ? 'turned on' : 'turned off'}`);
  };

  return (
    <>
      <PageHead title="Contact & Marketing Consent" sub="Who can contact you, and how. Change it any time." />
      {error && <LoadError message={error} onRetry={load} />}
      {!error && (
        <div className={p.card} style={{ maxWidth: 860 }}>
          {!data ? (
            <SkeletonRows rows={4} />
          ) : (
            <>
              {data.partners.map((pt) => (
                <ConsentRow
                  key={pt.partnerId}
                  title={pt.name}
                  detail={`Share my info for updates${pt.forChild ? ` · for ${pt.forChild}` : ''}${pt.since ? ` · ${pt.on ? 'given' : 'turned off'} ${day(pt.since)}` : ''}`}
                  on={pt.on}
                  busy={saving === changeKey({ partnerId: pt.partnerId, on: !pt.on })}
                  onFlip={() => void change({ partnerId: pt.partnerId, on: !pt.on }, `Sharing with ${pt.name}`)}
                />
              ))}
              <ConsentRow title="CLP News and Offers" detail="Email" on={data.clp.email} busy={saving === 'clp:email'} onFlip={() => void change({ clp: 'email', on: !data.clp.email }, 'CLP news')} />
              <ConsentRow title="Marketing Texts" detail={data.texts.available ? 'Separate opt-in' : 'Separate opt-in · texts aren’t available yet'} on={data.texts.marketing} disabled={!data.texts.available} />
              <ConsentRow title="Booking Texts" detail={data.texts.available ? 'Reminders and changes only' : 'Reminders and changes only · texts aren’t available yet, they come by email'} on={data.texts.booking} disabled={!data.texts.available} />
            </>
          )}
        </div>
      )}
      {data && !data.partners.length && <p className={p.note}>You don’t share your email with any partner yet. Subscribe on a partner’s page to get their updates.</p>}
      <p className={p.note}>Turning off sharing with a partner removes your email from their contact list right away. Booking confirmations and changes always reach you.</p>
      {toast.node}
    </>
  );
}
