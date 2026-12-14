'use client';

import { useState } from 'react';
import { setOpen, shownName, type AthleteProfile } from '@/content/myAthletes';
import { dateWord } from '@/content/people';
import s from '../people.module.css';

/** Always true for an under-18 on CLP (the design's guardian checklist). */
const YOUTH_RULES = [
  ['Open to Trials rules', '13+, your approval, no photos, no direct contact. Sport, NCAA, FIFA and state rules on top.'],
  ['Never paid to play', 'Youth can’t be paid. Paid offers are blocked.'],
  ['No photos shown', 'On any CLP page.'],
  ['Every message comes to you, CLP copied', 'No 1-on-1 contact with your child.'],
];

/**
 * One profile on My Recruiting (the design's athlete and guardian Overview): Open to Trials, when each kind of program
 * may make contact, and the programs that viewed it (names and when only: never their ratings or notes).
 */
export default function ProfileCard({ p, minAge, onSaved, onEdit }: { p: AthleteProfile; minAge: number; onSaved: (p: AthleteProfile) => void; onEdit: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const minor = p.age < 18;
  const who = minor ? p.name.split(/\s+/)[0] : 'me';
  const sports = p.sports.map((x) => `${x.sportLabel ?? x.sport} · ${x.posLabel ?? x.pos}`).join(' / ');
  const flip = async () => {
    if (!p.open && p.age < minAge) return setError(`Open to Trials starts at age ${minAge}.`);
    setBusy(true);
    setError('');
    try {
      onSaved((await setOpen(p, !p.open)).profile);
    } catch (err) {
      setError((err as Error).message || 'That didn’t save. Reload and try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={s.list}>
      <section className={s.card}>
        <div className={s.row}>
          <div className={s.spacer}>
            <strong className={s.cardTitle}>{p.name}</strong>
            <div className={s.small}>
              {sports} · {p.level} · age {p.age}
              {minor ? ` · partners see “${shownName(p)}”` : ''}
            </div>
            {p.best && <div className={s.small}>{`Best result: ${p.best.label} · ${p.best.value} (unverified until CLP measures it)`}</div>}
          </div>
          <button type="button" className={`${s.secondary} ${s.sm}`} onClick={onEdit}>
            Edit Profile
          </button>
        </div>
        <div className={s.row}>
          <span className={s.spacer}>
            <strong>Open to Trials</strong>
            <br />
            <span className={s.small}>{minor ? `Clubs, colleges and agents can find “${shownName(p)}” (no photo, no school). You approve every request.` : 'Clubs, colleges and leagues can find you in partner searches. Never on the public site.'}</span>
          </span>
          <button type="button" role="switch" aria-checked={p.open} aria-label={`Open to Trials for ${p.name}`} className={`${s.toggle} ${p.open ? s.toggleOn : ''}`} disabled={busy} onClick={flip} />
        </div>
        {p.openBy && <span className={s.small}>Turned on by {p.openBy.name} on {dateWord(p.openBy.at)}.</span>}
        {error && <div className={s.error}>{error}</div>}
      </section>
      <div className={s.grid2}>
        <section className={s.card}>
          <strong className={s.cardTitle}>When Programs Can Contact {who === 'me' ? 'Me' : who}</strong>
          {p.windows.map((w) => (
            <div key={w.who} className={s.row}>
              <span className={s.spacer}>
                <strong>{w.who}</strong>
                <br />
                <span className={s.small}>
                  {w.rule}
                  {w.open ? (minor ? ' · open, you still approve each request' : ' · open') : w.date ? ` · opens ${dateWord(w.date)}` : ''}
                </span>
              </span>
              <span className={`${s.pill} ${w.open ? s.pillGreen : ''}`}>{w.open ? 'Open' : 'Closed'}</span>
            </div>
          ))}
        </section>
        <section className={s.card}>
          <strong className={s.cardTitle}>Programs That Viewed {minor ? `${who}’s` : 'Your'} Profile</strong>
          {p.viewedBy.length ? (
            p.viewedBy.map((v) => (
              <div key={v.program} className={s.row}>
                <span className={s.spacer}>{v.program}</span>
                <span className={s.small}>viewed {dateWord(v.last)}</span>
              </div>
            ))
          ) : (
            <p className={s.muted}>No program has viewed {minor ? 'this' : 'your'} profile yet.</p>
          )}
          <p className={s.small}>You never see their ratings or notes. CLP doesn’t rate players.</p>
        </section>
      </div>
      {minor && (
        <section className={s.card}>
          <strong className={s.cardTitle}>Always True for {who}</strong>
          {YOUTH_RULES.map(([t, d]) => (
            <div key={t} className={s.row}>
              <span className={`${s.pill} ${s.pillGreen}`}>✓</span>
              <span className={s.spacer}>
                <strong>{t}</strong>
                <br />
                <span className={s.small}>{d}</span>
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
