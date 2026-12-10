'use client';

import Link from 'next/link';
import { useState } from 'react';
import { requestDataDeletion, setMyOpenToOffers, type MyApplications } from '@/content/people';
import type { PartnerUser } from '@/content/partnerSession';
import PeopleShell, { Skeleton } from '../PeopleShell';
import { useMyApplications } from '../applications/useMyApplications';
import s from '../people.module.css';

/**
 * Profile & Documents (/my-recruiting/profile/, the design's candidate profile): Open to Offers (the CLP Network), the
 * person's data as a file, and a data deletion request to CLP Support.
 */
export default function ProfileDocs() {
  return (
    <PeopleShell title="Profile & Documents" sub="Your CLP Network setting and your data. Your applications and their documents stay with each application.">
      {(user) => <Body user={user} />}
    </PeopleShell>
  );
}

function Body({ user }: { user: PartnerUser }) {
  const { data, error, reload, setData } = useMyApplications();
  if (error)
    return (
      <div className={`${s.card} ${s.row}`}>
        <span className={`${s.error} ${s.spacer}`}>{error}</span>
        <button type="button" className={`${s.secondary} ${s.sm}`} onClick={reload}>
          Try Again
        </button>
      </div>
    );
  if (!data) return <Skeleton rows={2} />;
  return (
    <div className={s.grid2}>
      <OpenToOffers data={data} onSaved={(network) => setData({ ...data, network })} />
      <YourData data={data} user={user} />
    </div>
  );
}

function OpenToOffers({ data, onSaved }: { data: MyApplications; onSaved: (n: MyApplications['network']) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const on = data.network.open;
  const flip = async () => {
    setBusy(true);
    setError('');
    try {
      onSaved(await setMyOpenToOffers(!on));
    } catch (err) {
      setError((err as Error).message || 'That didn’t save. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Open to Offers</strong>
      <div className={s.row}>
        <span className={s.spacer}>Let verified partners invite me to apply</span>
        <button type="button" role="switch" aria-checked={on} aria-label="Open to Offers" className={`${s.toggle} ${on ? s.toggleOn : ''}`} disabled={busy} onClick={flip} />
      </div>
      <p className={s.muted}>Partners see your first name, last initial and town until you apply. Their invites show in your application’s messages.</p>
      {error && <div className={s.error}>{error}</div>}
    </section>
  );
}

function YourData({ data, user }: { data: MyApplications; user: PartnerUser }) {
  const [asking, setAsking] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const download = () => {
    const file = {
      name: user.name,
      email: user.email,
      openToOffers: data.network.open,
      applications: data.items.map((a) => ({ job: a.job.title, partner: a.partner.name, stage: a.stage, applied: a.appliedAt })),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: 'my-clp-data.json' });
    link.click();
    URL.revokeObjectURL(url);
  };
  const request = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await requestDataDeletion(text.trim());
      setSent(r.link);
      setAsking(false);
    } catch (err) {
      setError((err as Error).message || 'That didn’t go through. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Your Data</strong>
      <div className={s.row}>
        <button type="button" className={`${s.secondary} ${s.sm}`} onClick={download}>
          Download My Data
        </button>
        {!asking && !sent && (
          <button type="button" className={`${s.danger} ${s.sm}`} onClick={() => setAsking(true)}>
            Request Data Deletion
          </button>
        )}
      </div>
      {asking && (
        <div className={s.list}>
          <label className={s.field}>
            Anything CLP should know (optional)
            <textarea className={s.input} rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <div className={s.row}>
            <button type="button" className={`${s.danger} ${s.sm}`} disabled={busy} onClick={request}>
              {busy ? 'Sending…' : 'Send Request'}
            </button>
            <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => setAsking(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {sent && (
        <div className={`${s.note} ${s.noteGreen}`}>
          Request sent to CLP Support. <Link href={sent.replace(/^https?:\/\/[^/]+/, '')}>Open the conversation</Link> to follow it.
        </div>
      )}
      {error && <div className={s.error}>{error}</div>}
      <p className={s.muted}>CLP completes deletion requests within 30 days. Hiring records employers must keep by law are kept for that time, then deleted.</p>
    </section>
  );
}
