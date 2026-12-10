'use client';

import { useState } from 'react';
import { fetchNil, type NilMember } from '@/content/programs';
import type { PartnerUser } from '@/content/partnerSession';
import PeopleShell, { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import LoadError from '../recruiting/LoadError';
import { useLoad } from '../useLoad';
import NilDeals from './NilDeals';
import NilJoinForm from './NilJoinForm';
import NilOverview from './NilOverview';
import NilPayouts from './NilPayouts';

type Tab = 'over' | 'deals' | 'pay';

/**
 * The NIL Program (/programs/nil/, the design's member and guardian page): brand deals, appearances and content,
 * checked against the rules for the level, sport and state, paid from escrow when the brand approves. A guardian runs
 * an under-18's: they sign, approve each deal and are paid.
 */
export default function NilPage() {
  return (
    <PeopleShell title="NIL Program" sub="Brand deals, appearances and content, checked against the rules for your level, sport and state. Money is held in escrow until the brand approves.">
      {(user) => <Body user={user} />}
    </PeopleShell>
  );
}

function Body({ user }: { user: PartnerUser }) {
  const { data, error, reload, set } = useLoad(fetchNil);
  const [tab, setTab] = useState<Tab>('over');
  const [joining, setJoining] = useState(false);
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Skeleton rows={2} />;
  const put = (member: NilMember) => set({ ...data, member });
  const m = data.member;
  if (joining) return <NilJoinForm rules={data.rules} signer={user.name} onDone={(mm) => (put(mm), setJoining(false))} onCancel={() => setJoining(false)} />;
  if (!m || m.status === 'ended')
    return (
      <section className={s.card}>
        <strong className={s.cardTitle}>Join the NIL Roster</strong>
        <p className={s.muted}>Get offers from brands running campaigns on CLP: college and high school athletes, pros, coaches and creators. Under 18? A parent or guardian joins and signs from their own account.</p>
        <div className={s.row}>
          <button type="button" className={s.primary} onClick={() => setJoining(true)}>
            Join & E-Sign
          </button>
        </div>
      </section>
    );
  const tabs: [Tab, string][] = [['over', 'Overview'], ['deals', 'Deals'], ['pay', 'Payouts']];
  return (
    <div className={s.list}>
      {m.minor && <div className={s.small}>Running {m.name}’s NIL as their guardian.</div>}
      <div className={s.row} role="tablist" aria-label="NIL Program">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={`${tab === id ? s.primary : s.secondary} ${s.sm}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'over' && <NilOverview m={m} rules={data.rules} onSaved={put} />}
      {tab === 'deals' && <NilDeals rules={data.rules} guardian={m.minor} />}
      {tab === 'pay' && <NilPayouts m={m} rules={data.rules} onSaved={put} />}
    </div>
  );
}
