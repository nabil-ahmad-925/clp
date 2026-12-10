'use client';

import Link from 'next/link';
import { useState } from 'react';
import { dateWord } from '@/content/people';
import { fetchFreeAgent, type FaIntro, type FaMember, type FreeAgent } from '@/content/programs';
import type { PartnerUser } from '@/content/partnerSession';
import PeopleShell, { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import LoadError from '../recruiting/LoadError';
import { useLoad } from '../useLoad';
import FaAgent from './FaAgent';
import FaApplyForm from './FaApplyForm';
import FaIntros from './FaIntros';
import FaOverview from './FaOverview';

type Tab = 'over' | 'intros' | 'agent';

/**
 * The Free Agent Program (/programs/free-agent/, the design's member page): get introduced to clubs, teams and programs,
 * privately. Apply, e-sign once CLP approves, approve each intro, and the agent.
 */
export default function FreeAgentPage() {
  return (
    <PeopleShell title="Free Agent Program" sub="Get introduced to clubs, teams and programs, privately. You approve every intro. You never pay CLP.">
      {(user) => <Body user={user} />}
    </PeopleShell>
  );
}

function Body({ user }: { user: PartnerUser }) {
  const { data, error, reload, set } = useLoad(fetchFreeAgent);
  const [tab, setTab] = useState<Tab>('over');
  const [applying, setApplying] = useState(false);
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Skeleton rows={2} />;
  const putMember = (member: FaMember) => set({ ...data, member });
  const putIntro = (i: FaIntro) => set({ ...data, intros: data.intros.map((x) => (x.id === i.id ? i : x)) });
  const m = data.member;
  if (applying) return <FaApplyForm program={data.program} onDone={(mm) => (putMember(mm), setApplying(false))} onCancel={() => setApplying(false)} />;
  if (!m || m.status === 'ended' || m.status === 'declined') return <Join data={data} onApply={() => setApplying(true)} />;
  const waiting = data.intros.filter((i) => i.status === 'member').length;
  const tabs: [Tab, string][] = [['over', 'Overview'], ['intros', `Intros${data.intros.length ? ` (${data.intros.length})` : ''}`], ['agent', 'My Agent']];
  return (
    <div className={s.list}>
      {waiting > 0 && tab !== 'intros' && (
        <div className={`${s.note} ${s.row}`}>
          <span className={s.spacer}>
            {waiting} intro{waiting > 1 ? 's wait' : ' waits'} for your answer.
          </span>
          <button type="button" className={`${s.primary} ${s.sm}`} onClick={() => setTab('intros')}>
            Review
          </button>
        </div>
      )}
      <div className={s.row} role="tablist" aria-label="Free Agent Program">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={`${tab === id ? s.primary : s.secondary} ${s.sm}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'over' && <FaOverview m={m} program={data.program} user={user.name} onSaved={putMember} />}
      {tab === 'intros' && <FaIntros intros={data.intros} onSaved={putIntro} />}
      {tab === 'agent' && <FaAgent m={m} program={data.program} onSaved={putMember} />}
    </div>
  );
}

/** Not in the program (or it ended): who it's for, and Apply. */
function Join({ data, onApply }: { data: FreeAgent; onApply: () => void }) {
  return (
    <div className={s.grid2}>
      <section className={s.card}>
        <strong className={s.cardTitle}>Join the Free Agent List</strong>
        {data.member?.status === 'declined' && (
          <div className={s.note}>
            CLP didn’t approve your last application{data.member.reason ? ` (${data.member.reason})` : ''}. You can apply again {data.program.reapplyDays} days after {dateWord(data.member.declinedAt)}.
          </div>
        )}
        <p className={s.muted}>
          For adults {data.program.minAge}+ not playing in college: players, coaches, trainers, S&C, GK coaches, referees and analysts, any sport. Partners with Scouting see an anonymous card and ask CLP for an intro. You approve each one.
        </p>
        <div className={s.row}>
          <button type="button" className={s.primary} onClick={onApply}>
            Apply
          </button>
        </div>
      </section>
      <section className={s.card}>
        <strong className={s.cardTitle}>In College or Under 18?</strong>
        <p className={s.muted}>College athletes and under-18s (with a guardian) work with brands through the NIL Program. Under-18s can be found by clubs and colleges through My Recruiting.</p>
        <div className={s.row}>
          <Link href="/programs/nil/" className={`${s.secondary} ${s.sm}`}>
            Open NIL Program
          </Link>
          <Link href="/my-recruiting/" className={`${s.secondary} ${s.sm}`}>
            My Recruiting
          </Link>
        </div>
      </section>
    </div>
  );
}
