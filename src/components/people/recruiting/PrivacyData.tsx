'use client';

import ProfilePhoto from './ProfilePhoto';
import PublicProfile from './PublicProfile';
import Link from 'next/link';
import { useState } from 'react';
import { eighteenOn, removeProfile, setShare, shownName, type AthleteProfile, type MyAthletes } from '@/content/myAthletes';
import { dateWord } from '@/content/people';
import PeopleShell, { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import LoadError from './LoadError';
import { useMyAthletes } from './useMyAthletes';

/** What partners see (the design's Privacy & Data checklist), for an adult's own profile and for an under-18's. */
const seen = (p: AthleteProfile): [string, string, boolean][] =>
  p.age < 18
    ? [
        ['First name and last initial only', `“${shownName(p)}”`, true],
        ['No photos, ever', 'CLP never shows photos of under-18s', true],
        ['No school name', 'Hidden from scouts', true],
        ['Age band and sport details', 'Never the exact date of birth', true],
        ['Partner ratings and scout notes', 'Other partners see an anonymous Scout Consensus only, unless you share the file', true],
      ]
    : [
        ['Full name', 'Shown to partners in searches', true],
        p.photo?.shown
          ? ['Your photo', 'Shown to partners in Find Athletes · view only, never downloaded', true]
          : ['Photos', p.photo ? 'Off · partners see your initials' : 'None added · partners see your initials', false],
        ['Partner ratings and scout notes', 'Other partners see an anonymous Scout Consensus only, unless you share the file', true],
        p.publicProfile && p.open ? ['Public profile', 'On CLP’s Athletes page · name, sport, level and town only', true] : ['Public profile', p.publicProfile ? 'On, but hidden while Open to Trials is off' : 'Off · only partners see you', false],
      ];

/** Privacy & Data (/my-recruiting/privacy/): per profile, what partners see, sharing the file, the data and removal. */
export default function PrivacyData() {
  return (
    <PeopleShell title="Privacy & Data" sub="What clubs, colleges and agents can see, and what they never can.">
      {() => <Body />}
    </PeopleShell>
  );
}

function Body() {
  const { data, error, reload, put } = useMyAthletes();
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Skeleton rows={2} />;
  if (!data.profiles.length)
    return (
      <div className={s.card}>
        <strong className={s.cardTitle}>No Athlete Profile Yet</strong>
        <p className={s.muted}>Create one on My Recruiting. Your job applications’ data is on Profile & Documents.</p>
        <div className={s.row}>
          <Link href="/my-recruiting/" className={s.primary}>
            Go to My Recruiting
          </Link>
        </div>
      </div>
    );
  return (
    <div className={s.list}>
      {data.profiles.map((p) => (
        <ProfilePrivacy key={p.id} p={p} data={data} onSaved={put} onRemoved={reload} />
      ))}
    </div>
  );
}

function ProfilePrivacy({ p, data, onSaved, onRemoved }: { p: AthleteProfile; data: MyAthletes; onSaved: (p: AthleteProfile) => void; onRemoved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message || 'That didn’t go through. Reload and try again.');
    } finally {
      setBusy(false);
    }
  };
  const download = () => {
    const file = { athlete: p.name, born: p.born, sports: p.sports, openToTrials: p.open, viewedBy: p.viewedBy, contactRequests: data.requests.filter((r) => r.athleteId === p.id), trialInvites: data.invites.filter((i) => i.athleteId === p.id) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `${p.name.split(/\s+/)[0].toLowerCase()}-clp-data.json` }).click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>{p.name}</strong>
      {seen(p).map(([t, d, on]) => (
        <div key={t} className={s.row}>
          <span className={`${s.pill} ${on ? s.pillGreen : ''}`}>{on ? '✓' : 'Off'}</span>
          <span className={s.spacer}>
            <strong>{t}</strong>
            <br />
            <span className={s.small}>{d}</span>
          </span>
        </div>
      ))}
      <div className={s.row}>
        <span className={s.spacer}>
          <strong>Share {p.age < 18 ? `${p.name.split(/\s+/)[0]}’s` : 'my'} file with partners</strong>
          <br />
          <span className={s.small}>Lets partners with Scouting see who gave each rating. Off by default.</span>
        </span>
        <button type="button" role="switch" aria-checked={p.shareFile} aria-label="Share the file" className={`${s.toggle} ${p.shareFile ? s.toggleOn : ''}`} disabled={busy} onClick={() => run(async () => onSaved((await setShare(p, !p.shareFile)).profile))} />
      </div>
      <PublicProfile p={p} onSaved={onSaved} />
      <ProfilePhoto p={p} onSaved={onSaved} />
      {p.age < 18 && <div className={s.note}>{p.name.split(/\s+/)[0]} turns 18 on {dateWord(eighteenOn(p.born))}. From then, they run their own profile from their own account.</div>}
      <div className={s.row}>
        <button type="button" className={`${s.secondary} ${s.sm}`} onClick={download}>
          Download Data
        </button>
        {!asking && (
          <button type="button" className={`${s.danger} ${s.sm}`} onClick={() => setAsking(true)}>
            Remove Profile
          </button>
        )}
        <Link href="/my-recruiting/profile/" className={`${s.secondary} ${s.sm}`}>
          Request Data Deletion
        </Link>
      </div>
      {asking && (
        <div className={`${s.note} ${s.row}`}>
          <span className={s.spacer}>Remove this profile? It leaves partner searches right away.</span>
          <button type="button" className={`${s.danger} ${s.sm}`} disabled={busy} onClick={() => run(async () => (await removeProfile(p), onRemoved()))}>
            {busy ? 'Removing…' : 'Remove'}
          </button>
          <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => setAsking(false)}>
            Keep It
          </button>
        </div>
      )}
      {error && <div className={s.error}>{error}</div>}
    </section>
  );
}
