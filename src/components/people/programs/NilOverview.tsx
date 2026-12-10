'use client';

import { useState } from 'react';
import { cancelNil, resignNil, updateNilProfile, type NilMember, type NilRules } from '@/content/programs';
import { dateWord } from '@/content/people';
import s from '../people.module.css';
import { useBusy } from './useBusy';

/**
 * NIL › Overview: the member's rule card (level, sport, state), what's always true, the agreement (signed again when a
 * minor turns 18 or the rules change), their profile (a new state re-checks every open deal) and cancelling.
 */
export default function NilOverview({ m, rules, onSaved }: { m: NilMember; rules: NilRules; onSaved: (m: NilMember) => void }) {
  const st = rules.states[m.state];
  const hs = m.level === 'HS';
  return (
    <div className={s.grid2}>
      <div className={s.list}>
        {m.status === 'resign' && <Resign m={m} onSaved={onSaved} />}
        {m.minor && m.turns18 && (
          <div className={s.note}>
            {m.name.split(/\s+/)[0]} turns 18 on {dateWord(m.turns18)}. Control moves to them that day and they sign the NIL agreement again.
          </div>
        )}
        <section className={s.card}>
          <strong className={s.cardTitle}>
            Your Rule Card · {m.levelLabel} · {m.state}
          </strong>
          {st?.note ? <p className={s.muted}>{st.note}</p> : <p className={s.muted}>CLP checks every offer against the rules for your level, sport and state before you see it.</p>}
          <span className={s.small}>Brands blocked by CLP: {rules.blocked.join(', ')}.</span>
        </section>
        <Profile m={m} onSaved={onSaved} />
      </div>
      <div className={s.list}>
        <section className={s.card}>
          <strong className={s.cardTitle}>Always True</strong>
          {[
            ['Paid-content disclosure on every post', '#ad or Paid Partnership'],
            ['No gambling, alcohol, vaping or adult brands', 'CLP blocks them'],
            ['Escrow', 'Paid when the brand approves your content'],
            ...(hs ? [[`No school or ${st?.hs ?? 'association'} logos or uniforms`, 'Content with them is blocked']] : []),
          ].map(([t, d]) => (
            <div key={t}>
              <strong>{t}</strong>
              <div className={s.small}>{d}</div>
            </div>
          ))}
        </section>
        <Agreement m={m} onSaved={onSaved} />
      </div>
    </div>
  );
}

function Resign({ m, onSaved }: { m: NilMember; onSaved: (m: NilMember) => void }) {
  const [name, setName] = useState('');
  const { busy, error, run } = useBusy();
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Sign Your Agreement Again</strong>
      <p className={s.muted}>{m.resignWhy}. Offers wait until it’s signed.</p>
      <label className={s.field}>
        Type the full name to sign ({m.minor ? m.guardian?.name : m.name})
        <input className={s.input} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {error && <div className={s.error}>{error}</div>}
      <div className={s.row}>
        <button type="button" className={s.primary} disabled={busy || !name.trim()} onClick={() => run(async () => onSaved((await resignNil(m, name.trim())).member))}>
          {busy ? 'Signing…' : 'E-Sign'}
        </button>
      </div>
    </section>
  );
}

function Profile({ m, onSaved }: { m: NilMember; onSaved: (m: NilMember) => void }) {
  const [f, setF] = useState({ state: m.state, school: m.school, followers: m.followers });
  const { busy, error, run } = useBusy();
  const changed = f.state.toUpperCase() !== m.state || f.school !== m.school || f.followers !== m.followers;
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Profile</strong>
      <div className={s.grid2}>
        <label className={s.field}>
          State
          <input className={s.input} maxLength={2} value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })} />
        </label>
        <label className={s.field}>
          Followers
          <input className={s.input} maxLength={20} value={f.followers} onChange={(e) => setF({ ...f, followers: e.target.value })} />
        </label>
      </div>
      <label className={s.field}>
        School
        <input className={s.input} maxLength={120} value={f.school} onChange={(e) => setF({ ...f, school: e.target.value })} />
      </label>
      <span className={s.small}>A new state re-checks every open deal against its rules.</span>
      {error && <div className={s.error}>{error}</div>}
      <div className={s.row}>
        <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy || !changed} onClick={() => run(async () => onSaved((await updateNilProfile(m, { ...f, state: f.state.trim().toUpperCase() })).member))}>
          {busy ? 'Saving…' : 'Save Profile'}
        </button>
      </div>
    </section>
  );
}

function Agreement({ m, onSaved }: { m: NilMember; onSaved: (m: NilMember) => void }) {
  const [asking, setAsking] = useState(false);
  const { busy, error, run } = useBusy();
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Agreement</strong>
      {m.agreement && (
        <span className={s.small}>
          Signed by {m.agreement.signedBy} on {dateWord(m.agreement.signedAt)}
          {m.agreement.guardian ? ' (guardian)' : ''} · non-exclusive
        </span>
      )}
      {m.status === 'ending' && <div className={s.note}>Ending{m.endsOn ? ` on ${dateWord(m.endsOn)}` : ''}. Deals already accepted finish and pay.</div>}
      {m.status === 'member' &&
        (asking ? (
          <div className={`${s.note} ${s.row}`}>
            <span className={s.spacer}>Cancel with notice? No new offers. Deals already accepted finish and pay.</span>
            <button type="button" className={`${s.danger} ${s.sm}`} disabled={busy} onClick={() => run(async () => onSaved((await cancelNil(m)).member))}>
              {busy ? 'Cancelling…' : 'Cancel Agreement'}
            </button>
            <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => setAsking(false)}>
              Keep It
            </button>
          </div>
        ) : (
          <div className={s.row}>
            <span className={s.spacer} />
            <button type="button" className={`${s.danger} ${s.sm}`} onClick={() => setAsking(true)}>
              Cancel Agreement
            </button>
          </div>
        ))}
      {error && <div className={s.error}>{error}</div>}
    </section>
  );
}
