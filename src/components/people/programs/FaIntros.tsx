'use client';

import { useState } from 'react';
import { answerIntro, messageIntro, type FaIntro } from '@/content/programs';
import { dateWord } from '@/content/people';
import s from '../people.module.css';
import { useBusy } from './useBusy';

const OPEN = ['approved', 'signed'];
const tone = (st: FaIntro['status']) => (OPEN.includes(st) ? s.pillGreen : st === 'declined' || st === 'closed' ? s.pillRed : s.pillAmber);

/**
 * Free Agent › Intros: a partner asks to meet them through CLP. They (or an exclusive agent first) approve or decline;
 * once approved, names are shared and they message here. The member pays nothing: a signed deal shows only as signed.
 */
export default function FaIntros({ intros, onSaved }: { intros: FaIntro[]; onSaved: (i: FaIntro) => void }) {
  if (!intros.length)
    return (
      <div className={s.card}>
        <strong className={s.cardTitle}>No Intros Yet</strong>
        <p className={s.muted}>Partners with Scouting see your anonymous card and ask CLP for an intro. Each one shows here for you to approve.</p>
      </div>
    );
  return (
    <div className={s.list}>
      {intros.map((i) => (
        <Intro key={i.id} i={i} onSaved={onSaved} />
      ))}
    </div>
  );
}

function Intro({ i, onSaved }: { i: FaIntro; onSaved: (i: FaIntro) => void }) {
  const [text, setText] = useState('');
  const { busy, error, run } = useBusy();
  const open = OPEN.includes(i.status);
  return (
    <article className={s.card}>
      <div className={s.row}>
        <div className={s.spacer}>
          <strong>
            {i.partnerName} · {i.opp}
          </strong>
          <div className={s.small}>
            {[i.pay, i.note].filter(Boolean).join(' · ')}
            {i.pay || i.note ? ' · ' : ''}
            {dateWord(i.createdAt)}
          </div>
        </div>
        <span className={`${s.pill} ${tone(i.status)}`}>{i.statusWords}</span>
      </div>
      {i.status === 'agent' && <p className={s.small}>{i.agentName} approves first, until {dateWord(i.agentUntil)}. Then it comes back to you.</p>}
      {i.deal && <div className={`${s.note} ${s.noteGreen}`}>Signed on {dateWord(i.deal.at)}. You pay CLP nothing.</div>}
      {i.messages.length > 0 && (
        <div className={s.list} style={{ gap: 6 }}>
          {i.messages.map((m, n) => (
            <div key={n} className={s.small}>
              <strong>{m.from === 'sys' ? 'CLP' : m.by || m.from}</strong> · {m.text}
            </div>
          ))}
        </div>
      )}
      {i.status === 'member' && (
        <div className={s.row}>
          <span className={`${s.small} ${s.spacer}`}>A yes shares your name and contact with {i.partnerName}, CLP copied.</span>
          <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => run(async () => onSaved((await answerIntro(i, false)).intro))}>
            Decline
          </button>
          <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy} onClick={() => run(async () => onSaved((await answerIntro(i, true)).intro))}>
            Approve Intro
          </button>
        </div>
      )}
      {open && (
        <div className={s.row}>
          <input className={`${s.input} ${s.spacer}`} maxLength={1000} placeholder={`Message ${i.partnerName}`} value={text} onChange={(e) => setText(e.target.value)} />
          <button
            type="button"
            className={`${s.primary} ${s.sm}`}
            disabled={busy || !text.trim()}
            onClick={() => run(async () => (onSaved((await messageIntro(i, text.trim())).intro), setText('')))}
          >
            Send
          </button>
        </div>
      )}
      {error && <div className={s.error}>{error}</div>}
    </article>
  );
}
