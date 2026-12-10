'use client';

import { useState, type FormEvent } from 'react';
import officials from '@/content/data/officials.json';
import { applyFreeAgent, type FaApplication, type FaMember, type FaProgram } from '@/content/programs';
import s from '../people.module.css';
import { useBusy } from './useBusy';

const SPORTS = officials.sports as [string, string][];

/**
 * Apply to the Free Agent Program (the design's Apply, about 3 minutes): adults 18+ not playing in college. No
 * criminal-history questions: youth work starts the checks after CLP approves. An agent is recorded and copied.
 */
export default function FaApplyForm({ program, onDone, onCancel }: { program: FaProgram; onDone: (m: FaMember) => void; onCancel: () => void }) {
  const [f, setF] = useState<FaApplication>({ kind: '', sports: [{ sport: '', position: '' }], level: '', levelNote: '', born: '', notInCollege: false, city: '', nationality: '', opps: [], youth: false, creds: [], bio: '' });
  const [creds, setCreds] = useState('');
  const [agent, setAgent] = useState({ name: '', org: '', email: '', exclusive: false });
  const { busy, error, run } = useBusy();
  const set = <K extends keyof FaApplication>(k: K, v: FaApplication[K]) => setF((x) => ({ ...x, [k]: v }));
  const sport = f.sports[0];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const body: FaApplication = { ...f, creds: creds.split(',').map((c) => c.trim()).filter(Boolean), ...(agent.name.trim() ? { agent: { ...agent, approves: agent.exclusive } } : {}) };
    run(async () => onDone((await applyFreeAgent(body)).member));
  };
  return (
    <form className={s.card} onSubmit={submit}>
      <strong className={s.cardTitle}>Apply to the Free Agent Program</strong>
      <p className={s.muted}>For adults {program.minAge}+ not playing in college. Players, coaches, trainers, S&C, GK coaches, referees and analysts, any sport. You never pay CLP.</p>
      <div className={s.grid2}>
        <label className={s.field}>
          I’m a
          <select className={s.input} value={f.kind} onChange={(e) => set('kind', e.target.value)}>
            <option value="">Choose one</option>
            {program.kinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Date of Birth
          <input className={s.input} type="date" value={f.born} onChange={(e) => set('born', e.target.value)} />
        </label>
        <label className={s.field}>
          Primary Sport
          <select className={s.input} value={sport.sport} onChange={(e) => set('sports', [{ ...sport, sport: e.target.value }])}>
            <option value="">Choose a sport</option>
            {SPORTS.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Position or Role (Optional)
          <input className={s.input} maxLength={40} value={sport.position} onChange={(e) => set('sports', [{ ...sport, position: e.target.value }])} />
        </label>
        <label className={s.field}>
          Level
          <select className={s.input} value={f.level} onChange={(e) => set('level', e.target.value)}>
            <option value="">Choose a level</option>
            {program.levels.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Level Details (Optional)
          <input className={s.input} maxLength={80} placeholder="Club, league or years" value={f.levelNote} onChange={(e) => set('levelNote', e.target.value)} />
        </label>
        <label className={s.field}>
          City
          <input className={s.input} maxLength={80} value={f.city} onChange={(e) => set('city', e.target.value)} />
        </label>
        <label className={s.field}>
          Nationality (Optional)
          <input className={s.input} maxLength={60} value={f.nationality} onChange={(e) => set('nationality', e.target.value)} />
        </label>
      </div>
      <div className={s.field}>
        Open To
        <div className={s.row}>
          {program.opps.map((o) => {
            const on = f.opps.includes(o);
            return (
              <button key={o} type="button" aria-pressed={on} className={`${on ? s.primary : s.secondary} ${s.sm}`} onClick={() => set('opps', on ? f.opps.filter((x) => x !== o) : [...f.opps, o])}>
                {o}
              </button>
            );
          })}
        </div>
      </div>
      <label className={s.field}>
        Credentials (Optional, separated by commas)
        <input className={s.input} maxLength={600} placeholder="USSF B License, SafeSport" value={creds} onChange={(e) => setCreds(e.target.value)} />
      </label>
      <label className={s.field}>
        About You (Optional)
        <textarea className={s.input} rows={3} maxLength={1000} value={f.bio} onChange={(e) => set('bio', e.target.value)} />
      </label>
      <div className={s.grid2}>
        <label className={s.field}>
          Agent or Agency (Optional)
          <input className={s.input} maxLength={80} placeholder="Leave blank if none" value={agent.name} onChange={(e) => setAgent({ ...agent, name: e.target.value })} />
        </label>
        {agent.name.trim() && (
          <>
            <label className={s.field}>
              Agency
              <input className={s.input} maxLength={80} value={agent.org} onChange={(e) => setAgent({ ...agent, org: e.target.value })} />
            </label>
            <label className={s.field}>
              Agent’s E-mail
              <input className={s.input} type="email" maxLength={254} value={agent.email} onChange={(e) => setAgent({ ...agent, email: e.target.value })} />
            </label>
            <label className={s.row}>
              <input type="checkbox" checked={agent.exclusive} onChange={(e) => setAgent({ ...agent, exclusive: e.target.checked })} />
              <span>Exclusive agent (approves intros first)</span>
            </label>
          </>
        )}
      </div>
      <label className={s.row}>
        <input type="checkbox" checked={f.youth} onChange={(e) => set('youth', e.target.checked)} />
        <span>I may work with players under 18 (CORI/SORI, registry and SafeSport checks before listing)</span>
      </label>
      <label className={s.row}>
        <input type="checkbox" checked={f.notInCollege} onChange={(e) => set('notInCollege', e.target.checked)} />
        <span>I’m not playing in college (college athletes join the NIL Program)</span>
      </label>
      <p className={s.small}>No criminal-history questions here. Checks start only after CLP approves, and only for work with under-18s.</p>
      {error && <div className={s.error}>{error}</div>}
      <div className={s.row}>
        <button type="submit" className={s.primary} disabled={busy}>
          {busy ? 'Sending…' : 'Send Application'}
        </button>
        <button type="button" className={s.secondary} disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
