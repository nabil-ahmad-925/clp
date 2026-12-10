'use client';

import Link from 'next/link';
import { useState } from 'react';
import { answerInvite, answerRequest, type ContactRequest, type MyAthletes, type TrialInvite } from '@/content/myAthletes';
import { dayWord, timeWord } from '@/content/jobApplication';
import { dateWord } from '@/content/people';
import PeopleShell, { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import LoadError from './LoadError';
import { useMyAthletes } from './useMyAthletes';

const WAITING_INVITE = ['guardian', 'athlete'];
const tone = (st: string) => (['approved', 'accepted'].includes(st) ? s.pillGreen : ['declined', 'withdrawn'].includes(st) ? s.pillRed : s.pillAmber);
const word = (st: string) => (WAITING_INVITE.includes(st) || st === 'waiting' ? 'Waiting on You' : st[0].toUpperCase() + st.slice(1));

/**
 * Invites & Approvals (/my-recruiting/invites/, the design's Invites & Offers and the guardian's Approvals): programs
 * asking to contact the athlete, and trial invites. A yes lets that program message the family (CLP copied on an
 * under-18's) or book the trial; nothing reaches an under-18 before the guardian says yes.
 */
export default function Approvals() {
  return (
    <PeopleShell title="Invites & Approvals" sub="Say yes or no to each request. A yes lets that program message you (CLP copied for under-18s) and book the trial.">
      {() => <Body />}
    </PeopleShell>
  );
}

function Body() {
  const { data, error, reload } = useMyAthletes();
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Skeleton />;
  if (!data.requests.length && !data.invites.length)
    return (
      <div className={s.card}>
        <strong className={s.cardTitle}>Nothing to Approve</strong>
        <p className={s.muted}>{data.profiles.length ? 'Requests and trial invites from clubs, colleges and agents show here first.' : 'Add an athlete profile on My Recruiting and turn on Open to Trials. Requests show here.'}</p>
      </div>
    );
  return <Lists data={data} onChanged={reload} />;
}

function Lists({ data, onChanged }: { data: MyAthletes; onChanged: () => void }) {
  return (
    <div className={s.list}>
      {data.invites.map((i) => (
        <Answer key={`i${i.id}`} kind="invite" item={i} onChanged={onChanged} />
      ))}
      {data.requests.map((r) => (
        <Answer key={`r${r.id}`} kind="request" item={r} onChanged={onChanged} />
      ))}
    </div>
  );
}

/** What the family should know about a trial: who'll be there (the two-adult rule), abroad, notes, attendance. */
function TrialFacts({ i }: { i: TrialInvite }) {
  const adults = i.session.adults ?? [];
  return (
    <>
      {adults.length > 0 && <span className={s.small}>Adults there: {adults.join(', ')}</span>}
      {i.session.abroad && <div className={s.note}>{`${i.session.country ? `${i.session.country} · ` : ''}${i.note}`}</div>}
      {i.session.notes && <span className={s.small}>{i.session.notes}</span>}
      {i.attendance && (
        <div className={s.row}>
          <span className={`${s.pill} ${i.attendance === 'attended' ? s.pillGreen : s.pillRed}`}>{i.attendance === 'attended' ? 'Attended' : 'Marked No-Show'}</span>
        </div>
      )}
    </>
  );
}

type AnswerProps = { kind: 'invite'; item: TrialInvite; onChanged: () => void } | { kind: 'request'; item: ContactRequest; onChanged: () => void };

function Answer(props: AnswerProps) {
  const { kind, item, onChanged } = props;
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const waiting = kind === 'invite' ? WAITING_INVITE.includes(item.status) : item.status === 'waiting';
  const go = async (yes: boolean) => {
    setBusy(true);
    setError('');
    try {
      if (props.kind === 'invite') await answerInvite(props.item, yes ? 'accept' : 'decline');
      else await answerRequest(props.item, yes ? 'approve' : 'decline', note.trim());
      onChanged();
    } catch (err) {
      setError((err as Error).message || 'That didn’t go through. Reload and try again.');
      setBusy(false);
    }
  };
  const what =
    props.kind === 'invite'
      ? `${props.item.session.title} · ${dayWord(props.item.session.date)}${props.item.session.time ? ` at ${timeWord(props.item.session.time)}` : ''} · ${props.item.session.place}`
      : props.item.message || 'Wants to contact you';
  return (
    <article className={s.card}>
      <div className={s.row}>
        <div className={s.spacer}>
          <strong>
            {item.from} · {kind === 'invite' ? 'Free Trial' : 'Contact Request'}
          </strong>
          <div className={s.small}>
            {item.fromType} · for {item.athlete} · {dateWord(item.at)}
          </div>
        </div>
        <span className={`${s.pill} ${tone(item.status)}`}>{word(item.status)}</span>
      </div>
      <p className={s.muted}>{what}</p>
      {props.kind === 'invite' && <TrialFacts i={props.item} />}
      {waiting && (
        <>
          <p className={s.small}>{kind === 'invite' ? 'Unpaid and free to attend, with two adults there. You can stay and watch.' : item.minor ? 'They can’t contact your child directly. A yes lets them message you, with CLP copied.' : 'A yes lets them message you.'}</p>
          {kind === 'request' && (
            <label className={s.field}>
              A note back (optional)
              <input className={s.input} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
          )}
          <div className={s.row}>
            <span className={s.spacer} />
            <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => go(false)}>
              Decline
            </button>
            <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy} onClick={() => go(true)}>
              {kind === 'invite' ? 'Accept' : 'Approve'}
            </button>
          </div>
        </>
      )}
      {props.kind === 'request' && props.item.link && (
        <div className={s.row}>
          <span className={`${s.small} ${s.spacer}`}>{props.item.minor ? 'You approved. Talk here, with CLP Youth Monitoring copied.' : 'You approved. Talk here.'}</span>
          <Link href={props.item.link} className={`${s.primary} ${s.sm}`}>
            Open Conversation
          </Link>
        </div>
      )}
      {error && <div className={s.error}>{error}</div>}
    </article>
  );
}
