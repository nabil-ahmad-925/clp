'use client';

import { useState, type FormEvent } from 'react';
import officials from '@/content/data/officials.json';
import { joinNil, type NilJoin, type NilMember, type NilRules } from '@/content/programs';
import s from '../people.module.css';
import { useBusy } from './useBusy';

const SPORTS = officials.sports as [string, string][];

/**
 * Join the NIL Program and e-sign (the design's CLP NIL Agreement, "a lawyer finalizes the wording"): an adult for
 * themself, or a parent or guardian for an under-18 (the guardian signs and is the payee). An LLC can be the payee.
 */
export default function NilJoinForm({ rules, signer, onDone, onCancel }: { rules: NilRules; signer: string; onDone: (m: NilMember) => void; onCancel: () => void }) {
  const [guardian, setGuardian] = useState(false);
  const [f, setF] = useState({ level: '', sport: '', state: '', school: '', followers: '', born: '', minorName: '', minorBorn: '', llc: '', signature: '' });
  const { busy, error, run } = useBusy();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const body: NilJoin = {
      level: f.level,
      sport: f.sport,
      state: f.state.trim().toUpperCase(),
      school: f.school,
      followers: f.followers,
      signature: f.signature.trim(),
      ...(guardian ? { minor: { name: f.minorName, born: f.minorBorn } } : { born: f.born }),
      ...(f.llc.trim() ? { payee: { kind: 'LLC' as const, name: f.llc.trim() } } : {}),
    };
    run(async () => onDone((await joinNil(body)).member));
  };
  const field = (k: keyof typeof f, label: string, extra: { max?: number; type?: string; placeholder?: string } = {}) => (
    <label className={s.field}>
      {label}
      <input className={s.input} type={extra.type} maxLength={extra.max} placeholder={extra.placeholder} value={f[k]} onChange={set(k)} />
    </label>
  );
  return (
    <form className={s.card} onSubmit={submit}>
      <strong className={s.cardTitle}>CLP NIL Agreement</strong>
      <div className={s.row}>
        <button type="button" aria-pressed={!guardian} className={`${!guardian ? s.primary : s.secondary} ${s.sm}`} onClick={() => setGuardian(false)}>
          For Myself (18+)
        </button>
        <button type="button" aria-pressed={guardian} className={`${guardian ? s.primary : s.secondary} ${s.sm}`} onClick={() => setGuardian(true)}>
          For My Child (Under 18)
        </button>
      </div>
      <div className={s.grid2}>
        {guardian ? (
          <>
            {field('minorName', 'Athlete’s Full Name', { max: 80 })}
            {field('minorBorn', 'Athlete’s Date of Birth', { type: 'date' })}
          </>
        ) : (
          field('born', 'Date of Birth', { type: 'date' })
        )}
        <label className={s.field}>
          Level
          <select className={s.input} value={f.level} onChange={set('level')}>
            <option value="">Choose a level</option>
            {rules.levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Sport
          <select className={s.input} value={f.sport} onChange={set('sport')}>
            <option value="">Choose a sport</option>
            {SPORTS.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {field('state', 'State', { max: 2, placeholder: 'MA' })}
        {field('school', 'School (Optional)', { max: 120 })}
        {field('followers', 'Followers (Optional)', { max: 20, placeholder: '12K' })}
        {field('llc', 'Paid to an LLC? Its Legal Name (Optional)', { max: 120 })}
      </div>
      <div className={s.list} style={{ gap: 6 }}>
        {[
          ['Non-exclusive', `Cancel with ${rules.noticeDays} days’ notice. Deals already accepted finish and pay.`],
          ['CLP share', `${rules.fees.sharePct}% of each deal. Brands pay CLP’s campaign fee on top.`],
          ['Your agent can be copied', 'Same as the Free Agent Program.'],
          ...(guardian ? [['You sign and are paid', 'Your child signs again themself when they turn 18.']] : []),
        ].map(([t, d]) => (
          <div key={t} className={s.small}>
            <strong>{t}</strong> · {d}
          </div>
        ))}
        <span className={s.small}>Draft agreement · a lawyer finalizes the wording.</span>
      </div>
      {field('signature', `${guardian ? 'Guardian signature' : 'Type your full name to sign'} (${signer})`, { max: 80 })}
      {error && <div className={s.error}>{error}</div>}
      <div className={s.row}>
        <button type="submit" className={s.primary} disabled={busy || !f.signature.trim()}>
          {busy ? 'Signing…' : 'E-Sign & Join'}
        </button>
        <button type="button" className={s.secondary} disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
