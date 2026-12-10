'use client';

import { useState } from 'react';
import officials from '@/content/data/officials.json';
import { FA_STEPS, cancelFreeAgent, money, signFreeAgent, type FaMember, type FaProgram } from '@/content/programs';
import { dateWord } from '@/content/people';
import s from '../people.module.css';
import { useBusy } from './useBusy';

const sportLabel = (id: string) => (officials.sports as [string, string][]).find(([x]) => x === id)?.[1] ?? id;

/** Free Agent › Overview: where they are, their profile, what partners see, and the agreement (e-sign, cancel). */
export default function FaOverview({ m, program, user, onSaved }: { m: FaMember; program: FaProgram; user: string; onSaved: (m: FaMember) => void }) {
  const at = FA_STEPS.findIndex(([st]) => st.includes(m.status));
  return (
    <div className={s.grid2}>
      <div className={s.list}>
        <section className={s.card}>
          <strong className={s.cardTitle}>Status</strong>
          <div className={s.steps}>
            {FA_STEPS.map(([, label], i) => (
              <span key={label} className={`${s.step} ${i === at ? s.stepOn : i < at ? s.stepDone : ''}`}>
                {i < at ? '✓' : i + 1} {label}
              </span>
            ))}
          </div>
          {m.status === 'applied' && <p className={s.muted}>CLP reviews every application{m.youth ? ' and your youth checks' : ''}. You’ll get the agreement to e-sign here once approved.</p>}
          {m.status === 'listed' && m.agreement && (
            <div className={`${s.note} ${s.noteGreen}`}>
              On the list · non-exclusive · {m.agreement.term} months from {dateWord(m.agreement.signedAt)} · partners see an anonymous card until you say yes.
            </div>
          )}
          {m.status === 'paused' && <div className={s.note}>Paused by CLP. Partners don’t see your card for now.</div>}
          {m.status === 'ending' && <div className={s.note}>Ending on {dateWord(m.endsOn)} · intros made before then stay covered for {m.agreement?.tailMonths ?? program.fees.tailMonths} months (tail period).</div>}
        </section>
        {m.status === 'agreement' && <SignCard m={m} program={program} user={user} onSaved={onSaved} />}
        <section className={s.card}>
          <strong className={s.cardTitle}>My Profile</strong>
          <Kv rows={[['Sports', m.sports.map((x) => `${sportLabel(x.sport)}${x.position ? ` · ${x.position}` : ''}`).join(', ')], ['Role', m.kind], ['Level', `${m.level}${m.levelNote ? ` · ${m.levelNote}` : ''}`], ['City', m.city], ['Credentials', m.creds.join(', ') || '—'], ['Works With Youth', m.youth ? `Yes · checks ${m.checks}` : 'No'], ['Open To', m.opps.join(', ')]]} />
        </section>
      </div>
      <div className={s.list}>
        <section className={s.card}>
          <strong className={s.cardTitle}>What Partners See</strong>
          <Kv rows={[['Anonymous card', 'Position, level, age band, city, Scout Consensus, CLP Verified badge'], ['Your name and contact', 'Only after you (or your agent, if allowed) approve'], ['Deals needing a certified agent', 'CLP refers you to an Agent partner certified in your sport']]} />
        </section>
        {m.agreement && ['listed', 'paused'].includes(m.status) && <AgreementCard m={m} onSaved={onSaved} />}
      </div>
    </div>
  );
}

function Kv({ rows }: { rows: [string, string][] }) {
  return (
    <div className={s.list} style={{ gap: 8 }}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <strong>{k}</strong>
          <div className={s.small}>{v}</div>
        </div>
      ))}
    </div>
  );
}

/** CLP approved: the agreement to read and e-sign (6 or 12 months, non-exclusive). */
function SignCard({ m, program, user, onSaved }: { m: FaMember; program: FaProgram; user: string; onSaved: (m: FaMember) => void }) {
  const [term, setTerm] = useState(program.terms.at(-1) ?? 12);
  const [name, setName] = useState('');
  const { busy, error, run } = useBusy();
  const f = program.fees;
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Review & E-Sign</strong>
      <p className={s.muted}>
        Non-exclusive · {program.noticeDays} days’ notice to cancel · intros CLP made stay covered for {f.tailMonths} months after it ends. You never pay CLP: a team that signs you through a CLP intro pays CLP a placement fee ({f.pct}%, at least {money(f.min)}).
      </p>
      <div className={s.row}>
        {program.terms.map((t) => (
          <button key={t} type="button" aria-pressed={term === t} className={`${term === t ? s.primary : s.secondary} ${s.sm}`} onClick={() => setTerm(t)}>
            {t} Months
          </button>
        ))}
      </div>
      <label className={s.field}>
        Type your full name to sign ({user})
        <input className={s.input} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {error && <div className={s.error}>{error}</div>}
      <div className={s.row}>
        <button type="button" className={s.primary} disabled={busy || !name.trim()} onClick={() => run(async () => onSaved((await signFreeAgent(m, term, name.trim())).member))}>
          {busy ? 'Signing…' : 'E-Sign Agreement'}
        </button>
        <button type="button" className={s.danger} disabled={busy} onClick={() => run(async () => onSaved((await cancelFreeAgent(m)).member))}>
          Withdraw
        </button>
      </div>
    </section>
  );
}

function AgreementCard({ m, onSaved }: { m: FaMember; onSaved: (m: FaMember) => void }) {
  const [asking, setAsking] = useState(false);
  const { busy, error, run } = useBusy();
  const a = m.agreement!;
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Agreement</strong>
      <Kv rows={[['Type', 'Non-exclusive'], ['Term', `${a.term} months · signed ${dateWord(a.signedAt)} · ends ${dateWord(a.ends)}`], ['Cancel', `${a.noticeDays} days’ notice`], ['Tail', `${a.tailMonths} months for intros CLP made`]]} />
      {asking ? (
        <div className={`${s.note} ${s.row}`}>
          <span className={s.spacer}>Cancel the agreement? You leave the list after {a.noticeDays} days’ notice.</span>
          <button type="button" className={`${s.danger} ${s.sm}`} disabled={busy} onClick={() => run(async () => onSaved((await cancelFreeAgent(m)).member))}>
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
      )}
      {error && <div className={s.error}>{error}</div>}
    </section>
  );
}
