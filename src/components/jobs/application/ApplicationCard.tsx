'use client';

import { useState } from 'react';
import { KIND_WORD, dayWord, timeWord, type Application } from '@/content/jobApplication';
import g from '../../pages/GuestMessages.module.css';
import InternshipBox from './InternshipBox';
import NetworkBox from './NetworkBox';
import OfferDialog from './OfferDialog';
import PickTimeDialog from './PickTimeDialog';
import RateDialog from './RateDialog';
import s from './application.module.css';
import { useApplication } from './useApplication';

type Props = { id: string; t: string; version: number; onAnswered: (said: string) => Promise<void> };

/** What the card says about the interview: booked, the times to pick from, or waiting. */
function interviewLine(a: Application) {
  const i = a.interview;
  if (!i) return 'No interview yet';
  if (i.status === 'booked' && i.date) return `${dayWord(i.date)} · ${timeWord(i.time)} · ${KIND_WORD[i.kind]}${i.place ? ` · ${i.place}` : ''}`;
  if (i.slots.length) return `Pick a time · ${i.slots.length} offered · ${KIND_WORD[i.kind]}`;
  return `The team asked for times that work · ${KIND_WORD[i.kind]}`;
}

/**
 * The interview card on top of a job application's conversation, from the candidate's side (the design's candidate
 * thread): where it stands, the interview, and Pick a Time or Review Offer when there's one to answer. What they pick
 * or answer is also written into the conversation, so the team sees it.
 */
export default function ApplicationCard({ id, t, version, onAnswered }: Props) {
  const { app, failed, replace } = useApplication(id, t, version);
  const [open, setOpen] = useState<'' | 'pick' | 'offer' | 'rate'>('');
  const [rated, setRated] = useState(0);
  if (failed) return null;
  if (!app)
    return (
      <div className={s.card} aria-busy="true" aria-label="Loading your application">
        <span className={`${s.icon} ${s.bone}`} />
        <span className={s.body}>
          <span className={s.bone} style={{ width: '40%', height: 10 }} />
          <span className={s.bone} style={{ width: '65%', height: 14 }} />
          <span className={s.bone} style={{ width: '50%', height: 12 }} />
        </span>
      </div>
    );
  const offerOpen = app.offer && !app.offer.signedAt && !app.offer.declinedAt;
  const canPick = app.interview?.status === 'invited' && app.interview.slots.length > 0;
  // A past round they haven't rated yet (the design's note under the card).
  const toRate = (app.feedback ?? []).find((f) => !f.mine);
  // Rated already (now or before): a line says so, so the button leaving isn't a mystery.
  const ratedWith = rated ? toRate?.withName : !toRate ? (app.feedback ?? []).find((f) => f.mine)?.withName : undefined;
  const done = (next: Application, said: string) => {
    replace(next);
    setOpen('');
    void onAnswered(said);
  };
  return (
    <>
      <div className={s.card}>
        <span className={s.icon} aria-hidden>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
          </svg>
        </span>
        <span className={s.body}>
          <span className={s.k}>Your Application · {app.job.org}</span>
          <b>{app.job.title}</b>
          <span className={s.line}>{interviewLine(app)}</span>
        </span>
        <span className={s.actions}>
          <span className={s.pill} data-tone={/Hired/.test(app.stage) ? 'green' : /Declined|Not Selected/.test(app.stage) ? 'grey' : 'gold'}>
            {app.offer?.signedAt ? 'Offer Accepted' : offerOpen ? 'Offer Sent' : app.stage}
          </span>
          {offerOpen && (
            <button type="button" className={`${g.primary} ${s.small}`} onClick={() => setOpen('offer')}>
              Review Offer
            </button>
          )}
          {canPick && (
            <button type="button" className={`${g.primary} ${s.small}`} onClick={() => setOpen('pick')}>
              Pick a Time
            </button>
          )}
        </span>
      </div>
      {toRate && !rated && (
        <div className={s.rate}>
          <span>
            <b>How was your interview with {toRate.withName}?</b> Rate it privately. They see it only after they give their feedback, or in 14 days.
          </span>
          <button type="button" className={`${g.primary} ${s.small}`} onClick={() => setOpen('rate')}>
            Rate Interview
          </button>
        </div>
      )}
      {ratedWith && (
        <div className={s.rate} role="status">
          <span>✓ You rated your interview with {ratedWith}. Thank you.</span>
        </div>
      )}
      {app.internship && <InternshipBox key={JSON.stringify(app.internship)} id={id} t={t} internship={app.internship} />}
      {app.network && <NetworkBox key={String(app.network.open)} id={id} t={t} network={app.network} />}
      {open === 'rate' && toRate && <RateDialog id={id} t={t} item={toRate} onClose={() => setOpen('')} onDone={() => (setOpen(''), setRated((n) => n + 1))} />}
      {open === 'pick' && app.interview && <PickTimeDialog id={id} t={t} interview={app.interview} onClose={() => setOpen('')} onDone={done} />}
      {open === 'offer' && app.offer && <OfferDialog id={id} t={t} org={app.job.org} title={app.job.title} offer={app.offer} onClose={() => setOpen('')} onDone={done} />}
    </>
  );
}
