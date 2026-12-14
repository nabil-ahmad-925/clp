'use client';

import { useState, type FormEvent } from 'react';
import { addProfile, editProfile, blankProfile, inputOf, type AthleteProfile, type MyAthletes, type ProfileInput } from '@/content/myAthletes';
import s from '../people.module.css';

const LEVELS = ['Youth Club', 'High School', 'College', 'Adult Amateur', 'Semi-Pro', 'Pro / Retired'];
const MAX_SPORTS = 3;

type Props = { rules: MyAthletes['rules']; guardian: boolean; profile?: AthleteProfile; onSaved: (p: AthleteProfile) => void; onCancel: () => void };

/**
 * An athlete profile (the API checks it all): an adult's own (18+), or a guardian's under-18. Sports with their main
 * position, level, club, school, town, state, graduation year (NCAA calendar), and the governing body they're
 * registered with (its tryout window).
 */
export default function ProfileForm({ rules, guardian, profile, onSaved, onCancel }: Props) {
  const [f, setF] = useState<ProfileInput>(() => (profile ? inputOf(profile) : blankProfile()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = <K extends keyof ProfileInput>(k: K, v: ProfileInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const setSport = (i: number, sport: string, pos: string) => set('sports', f.sports.map((x, j) => (j === i ? { sport, pos, sec: [] } : x)));
  const bodies = rules.bodies.filter((b) => f.sports.some((x) => x.sport === b.sport));
  const sportIds = Object.keys(rules.sports);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...f, state: f.state.trim().toUpperCase(), sports: f.sports.filter((x) => x.sport) };
      const r = profile ? await editProfile(profile, body) : await addProfile(body, guardian);
      onSaved(r.profile);
    } catch (err) {
      setError((err as Error).message || 'That didn’t save. Try again.');
    } finally {
      setBusy(false);
    }
  };
  const input = (k: 'name' | 'club' | 'school' | 'town', label: string, max: number) => (
    <label className={s.field}>
      {label}
      <input className={s.input} maxLength={max} value={f[k]} onChange={(e) => set(k, e.target.value)} />
    </label>
  );
  return (
    <form className={s.card} onSubmit={submit}>
      <strong className={s.cardTitle}>{profile ? 'Edit Profile' : guardian ? 'Add Your Child' : 'Create My Athlete Profile'}</strong>
      <p className={s.muted}>{guardian ? 'Under 18: partners only ever see first name and last initial, no photo and no school. Every request comes to you first.' : 'For athletes 18 and over. Under 18? A parent or guardian adds the profile from their account.'}</p>
      <div className={s.grid2}>
        {input('name', 'Athlete’s Full Name', 80)}
        <label className={s.field}>
          Date of Birth
          <input className={s.input} type="date" value={f.born} onChange={(e) => set('born', e.target.value)} />
        </label>
      </div>
      {f.sports.map((x, i) => (
        <div key={i} className={s.grid2}>
          <label className={s.field}>
            Sport {f.sports.length > 1 ? i + 1 : ''}
            <select className={s.input} value={x.sport} onChange={(e) => setSport(i, e.target.value, '')}>
              <option value="">Choose a sport</option>
              {sportIds.map((id) => (
                <option key={id} value={id} disabled={f.sports.some((y, j) => j !== i && y.sport === id)}>
                  {rules.sports[id].label}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Main Position
            <select className={s.input} value={x.pos} disabled={!x.sport} onChange={(e) => setSport(i, x.sport, e.target.value)}>
              <option value="">Choose a position</option>
              {x.sport &&
                Object.entries(rules.sports[x.sport].pos).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
            </select>
          </label>
        </div>
      ))}
      <div className={s.row}>
        {f.sports.length < MAX_SPORTS && (
          <button type="button" className={`${s.secondary} ${s.sm}`} onClick={() => set('sports', [...f.sports, { sport: '', pos: '', sec: [] }])}>
            Add Another Sport
          </button>
        )}
        {f.sports.length > 1 && (
          <button type="button" className={`${s.secondary} ${s.sm}`} onClick={() => set('sports', f.sports.slice(0, -1))}>
            Remove Last Sport
          </button>
        )}
      </div>
      <div className={s.grid2}>
        <label className={s.field}>
          Level
          <select className={s.input} value={f.level} onChange={(e) => set('level', e.target.value)}>
            <option value="">Choose a level</option>
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Graduation Year (Optional)
          <input className={s.input} inputMode="numeric" maxLength={4} value={f.grad} onChange={(e) => set('grad', e.target.value.replace(/\D/g, ''))} />
        </label>
        {input('club', 'Club or Team (Optional)', 80)}
        {input('school', 'School (Optional)', 80)}
        {input('town', 'Town (Optional)', 60)}
        <label className={s.field}>
          State (Optional)
          <input className={s.input} maxLength={2} placeholder="MA" value={f.state} onChange={(e) => set('state', e.target.value)} />
        </label>
      </div>
      {/* Partners see it as entered and unverified until CLP measures the athlete at a combine. */}
      <div className={s.grid2}>
        <label className={s.field}>
          Best Result (Optional)
          <input className={s.input} maxLength={40} placeholder="40 yd dash" value={f.best.label} onChange={(e) => set('best', { ...f.best, label: e.target.value })} />
        </label>
        <label className={s.field}>
          Figure
          <input className={s.input} maxLength={24} placeholder="4.6 s" value={f.best.value} onChange={(e) => set('best', { ...f.best, value: e.target.value })} />
        </label>
      </div>
      <label className={s.row}>
        <input type="checkbox" checked={f.ncaa} onChange={(e) => set('ncaa', e.target.checked)} />
        <span>NCAA athlete (paid play or an agent contract can end eligibility, and partners are warned)</span>
      </label>
      {bodies.length > 0 && (
        <div className={s.grid2}>
          <label className={s.field}>
            Registered With a Governing Body (Optional)
            <select className={s.input} value={f.registered?.body ?? ''} onChange={(e) => set('registered', e.target.value ? { body: e.target.value, club: f.registered?.club ?? '' } : null)}>
              <option value="">Not registered</option>
              {bodies.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.body}
                  {b.state ? ` · ${b.state}` : ''}
                </option>
              ))}
            </select>
          </label>
          {f.registered && (
            <label className={s.field}>
              Club They’re Registered With
              <input className={s.input} maxLength={80} value={f.registered.club} onChange={(e) => set('registered', { body: f.registered!.body, club: e.target.value })} />
            </label>
          )}
        </div>
      )}
      {error && <div className={s.error}>{error}</div>}
      <div className={s.row}>
        <button type="submit" className={s.primary} disabled={busy}>
          {busy ? 'Saving…' : profile ? 'Save Changes' : 'Create Profile'}
        </button>
        <button type="button" className={s.secondary} disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
