'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { AthleteProfile, MyAthletes } from '@/content/myAthletes';
import PeopleShell, { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import LoadError from './LoadError';
import ClpEvents from './ClpEvents';
import DraftOffers from './DraftOffers';
import ProfileCard from './ProfileCard';
import ProfileForm from './ProfileForm';
import VerifiedResults from './VerifiedResults';
import { useMyAthletes } from './useMyAthletes';

type Editing = { guardian: boolean; profile?: AthleteProfile } | null;

/**
 * My Recruiting › Overview (/my-recruiting/, the design's athlete and guardian Overview): each profile the account
 * runs (theirs at 18+, their children's as guardian), what waits for them, and the start for a new one.
 */
export default function RecruitingOverview() {
  return (
    <PeopleShell title="My Recruiting" sub="Control who can find you or your child and answer each request. Partner ratings and scout notes are never shown here, only that a program viewed the profile.">
      {() => <Body />}
    </PeopleShell>
  );
}

function Body() {
  const { data, error, reload, put } = useMyAthletes();
  const [editing, setEditing] = useState<Editing>(null);
  const [pick, setPick] = useState('');
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Skeleton rows={2} />;
  const saved = (p: AthleteProfile) => {
    put(p);
    setPick(p.id);
    setEditing(null);
  };
  if (editing) return <ProfileForm rules={data.rules} guardian={editing.guardian} profile={editing.profile} onSaved={saved} onCancel={() => setEditing(null)} />;
  if (!data.profiles.length) return <Start onStart={(guardian) => setEditing({ guardian })} />;
  const current = data.profiles.find((p) => p.id === pick) ?? data.profiles[0];
  const hasOwn = data.profiles.some((p) => !p.guardian);
  return (
    <div className={s.list}>
      <Waiting data={data} />
      <DraftOffers />
      <div className={s.row}>
        {data.profiles.length > 1 &&
          data.profiles.map((p) => (
            <button key={p.id} type="button" className={`${p.id === current.id ? s.primary : s.secondary} ${s.sm}`} onClick={() => setPick(p.id)}>
              {p.name.split(/\s+/)[0]}
            </button>
          ))}
        <span className={s.spacer} />
        {!hasOwn && (
          <button type="button" className={`${s.secondary} ${s.sm}`} onClick={() => setEditing({ guardian: false })}>
            Add My Own Profile (18+)
          </button>
        )}
        <button type="button" className={`${s.secondary} ${s.sm}`} onClick={() => setEditing({ guardian: true })}>
          Add Your Child
        </button>
      </div>
      <ProfileCard key={current.id} p={current} minAge={data.rules.minAge} onSaved={put} onEdit={() => setEditing({ guardian: current.guardian, profile: current })} />
      <VerifiedResults key={`v-${current.id}`} athleteId={current.id} first={current.name.split(/\s+/)[0]} />
      <ClpEvents />
      {current.age >= 18 && (
        <section className={`${s.card} ${s.row}`}>
          <span className={s.spacer}>
            <strong className={s.cardTitle}>CLP Free Agent Program</strong>
            <br />
            <span className={s.small}>Partners with Scouting see an anonymous card and ask for an intro. You approve each one.</span>
          </span>
          <Link href="/programs/free-agent/" className={`${s.secondary} ${s.sm}`}>
            Open Free Agent Program
          </Link>
        </section>
      )}
    </div>
  );
}

/** Requests and invites waiting for an answer. */
function Waiting({ data }: { data: MyAthletes }) {
  const n = data.requests.filter((r) => r.status === 'waiting').length + data.invites.filter((i) => ['guardian', 'athlete'].includes(i.status)).length;
  if (!n) return null;
  return (
    <div className={`${s.note} ${s.row}`}>
      <span className={s.spacer}>
        {n} request{n > 1 ? 's wait' : ' waits'} for your answer.
      </span>
      <Link href="/my-recruiting/invites/" className={`${s.primary} ${s.sm}`}>
        Review {n === 1 ? 'It' : 'Them'}
      </Link>
    </div>
  );
}

/** No profile yet: an adult's own, or a guardian's child. */
function Start({ onStart }: { onStart: (guardian: boolean) => void }) {
  return (
    <div className={s.grid2}>
      <section className={s.card}>
        <strong className={s.cardTitle}>I’m 18 or Older</strong>
        <p className={s.muted}>Create your athlete profile, then turn on Open to Trials so clubs, colleges and leagues can find you and ask to contact you.</p>
        <div className={s.row}>
          <button type="button" className={s.primary} onClick={() => onStart(false)}>
            Create My Profile
          </button>
        </div>
      </section>
      <section className={s.card}>
        <strong className={s.cardTitle}>I’m a Parent or Guardian</strong>
        <p className={s.muted}>Add your child (13 to 17 for Open to Trials). You approve every contact, trial and invite before anything reaches them.</p>
        <div className={s.row}>
          <button type="button" className={s.primary} onClick={() => onStart(true)}>
            Add My Child
          </button>
        </div>
      </section>
    </div>
  );
}
