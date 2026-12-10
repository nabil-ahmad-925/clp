'use client';

import { useState } from 'react';
import { setFaAgent, type FaAgent as Agent, type FaMember, type FaProgram } from '@/content/programs';
import s from '../people.module.css';
import { useBusy } from './useBusy';

/** How CLP works with agents (the design's My Agent card). */
const RULES = (hours: number): [string, string][] => [
  ['Agent copied on intros and messages', 'Always'],
  ['Exclusive agent', `Approves every intro first. No answer in ${hours} hours, and it goes back to you. They stay copied.`],
  ['Non-exclusive agent', 'You decide. They’re copied.'],
  ['Only CLP-vetted agents', 'Licence, state registration, standing and CLP partner terms checked. Unvetted agents can’t approve or be paid.'],
  ['You can revoke approval rights', 'Any time, from this page'],
];

const blank: Agent = { name: '', org: '', email: '', exclusive: false, approves: false };

/** Free Agent › My Agent: their agent (add, edit, remove, revoke or restore approval rights) and CLP's agent rules. */
export default function FaAgent({ m, program, onSaved }: { m: FaMember; program: FaProgram; onSaved: (m: FaMember) => void }) {
  const [form, setForm] = useState<Agent | null>(null);
  const { busy, error, run } = useBusy();
  const a = m.agent;
  const save = (agent: Agent | null) => run(async () => (onSaved((await setFaAgent(m, agent)).member), setForm(null)));
  return (
    <div className={s.grid2}>
      <section className={s.card}>
        <strong className={s.cardTitle}>My Agent or Agency</strong>
        {form ? (
          <>
            <label className={s.field}>
              Agent’s Name
              <input className={s.input} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className={s.field}>
              Agency (Optional)
              <input className={s.input} maxLength={120} value={form.org ?? ''} onChange={(e) => setForm({ ...form, org: e.target.value })} />
            </label>
            <label className={s.field}>
              E-mail (Optional)
              <input className={s.input} type="email" maxLength={200} value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className={s.row}>
              <input type="checkbox" checked={Boolean(form.exclusive)} onChange={(e) => setForm({ ...form, exclusive: e.target.checked, approves: e.target.checked })} />
              <span>Exclusive agent (approves intros first, once CLP has vetted them)</span>
            </label>
            <div className={s.row}>
              <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy || !form.name.trim()} onClick={() => save(form)}>
                {busy ? 'Saving…' : 'Save Agent'}
              </button>
              <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => setForm(null)}>
                Cancel
              </button>
            </div>
          </>
        ) : a ? (
          <>
            <div>
              <strong>{a.name}</strong>
              <div className={s.small}>{[a.org, a.email].filter(Boolean).join(' · ')}</div>
            </div>
            <span className={s.small}>{!a.exclusive ? 'Non-exclusive · you decide, they’re copied' : a.approves ? 'Exclusive · approves intros first once CLP has vetted them' : 'Exclusive · approval rights revoked, you decide'}</span>
            <div className={s.row}>
              {a.exclusive && (
                <button type="button" className={`${s.danger} ${s.sm}`} disabled={busy} onClick={() => save({ ...a, approves: !a.approves })}>
                  {a.approves ? 'Revoke Approval Rights' : 'Restore Approval Rights'}
                </button>
              )}
              <span className={s.spacer} />
              <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => save(null)}>
                Remove
              </button>
              <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy} onClick={() => setForm({ ...blank, ...a })}>
                Edit Agent
              </button>
            </div>
          </>
        ) : (
          <>
            <p className={s.muted}>No agent recorded. If you have an agent or agency, CLP works with them.</p>
            <div className={s.row}>
              <button type="button" className={`${s.primary} ${s.sm}`} onClick={() => setForm(blank)}>
                Add My Agent
              </button>
            </div>
          </>
        )}
        {error && <div className={s.error}>{error}</div>}
      </section>
      <section className={s.card}>
        <strong className={s.cardTitle}>How CLP Works With Agents</strong>
        {RULES(program.agentHours).map(([t, d]) => (
          <div key={t}>
            <strong>{t}</strong>
            <div className={s.small}>{d}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
