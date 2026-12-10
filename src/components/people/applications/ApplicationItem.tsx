'use client';

import Link from 'next/link';
import { useState } from 'react';
import { dayWord, timeWord, withdrawApplication } from '@/content/jobApplication';
import { STEPS, conversationHref, dateWord, needsOf, stepOf, type MyApplication } from '@/content/people';
import Crest from '../Crest';
import s from '../people.module.css';

const toneOf = (stage: string) => (stage === 'Hired' || stage === 'Offer' ? s.pillGreen : ['Withdrawn', 'Not Selected', 'Offer Declined'].includes(stage) ? s.pillRed : stage === 'Interview' ? s.pillAmber : '');

/**
 * One application (the design's My Applications card): the partner, where it stands on the five steps, what needs
 * them (an offer, a time to pick: both answered in the conversation), Withdraw and Messages.
 */
export default function ApplicationItem({ a, onChanged }: { a: MyApplication; onChanged: () => void }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const at = stepOf(a.stage);
  const needs = needsOf(a);
  const mayWithdraw = !a.closed && a.stage !== 'Hired';
  const withdraw = async () => {
    setBusy(true);
    setError('');
    try {
      await withdrawApplication(a.threadId, a.t);
      setAsking(false);
      onChanged();
    } catch (err) {
      setError((err as Error).message || 'That didn’t go through. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className={s.card}>
      <div className={s.row}>
        <Crest {...a.partner} />
        <div className={s.spacer}>
          <strong>{a.job.title}</strong>
          <div className={s.small}>
            {a.partner.slug ? <Link className={s.link} href={`/partner/?p=${encodeURIComponent(a.partner.slug)}`}>{a.partner.name}</Link> : a.partner.name} · applied {dateWord(a.appliedAt)}
            {a.jobGone ? ' · this job was removed' : ''}
          </div>
        </div>
        <span className={`${s.pill} ${toneOf(a.stage)}`}>{a.stage}</span>
      </div>
      {at >= 0 && (
        <div className={s.steps} aria-label={`Step ${at + 1} of ${STEPS.length}: ${a.stage}`}>
          {STEPS.map((step, i) => (
            <span key={step} className={`${s.step} ${i === at ? s.stepOn : i < at ? s.stepDone : ''}`}>
              {i < at ? '✓' : i + 1} {step}
            </span>
          ))}
        </div>
      )}
      {needs === 'offer' && a.offer && (
        <div className={`${s.note} ${s.noteGreen} ${s.row}`}>
          <span className={s.spacer}>
            Offer: {a.offer.pay}
            {a.offer.startDate ? ` · start ${dateWord(a.offer.startDate)}` : ''}
            {a.offer.respondBy ? ` · answer by ${dateWord(a.offer.respondBy)}` : ''}
          </span>
          <Link href={conversationHref(a)} className={`${s.primary} ${s.sm}`}>
            Review Offer
          </Link>
        </div>
      )}
      {needs === 'pick' && (
        <div className={`${s.note} ${s.row}`}>
          <span className={s.spacer}>Pick an interview time</span>
          <Link href={conversationHref(a)} className={`${s.primary} ${s.sm}`}>
            Pick a Time
          </Link>
        </div>
      )}
      {a.interview?.status === 'booked' && !a.closed && (
        <div className={s.small}>
          Interview booked · {dayWord(a.interview.date)} at {timeWord(a.interview.time)}
        </div>
      )}
      {error && <div className={s.error}>{error}</div>}
      {asking ? (
        <div className={`${s.note} ${s.row}`}>
          <span className={s.spacer}>Withdraw your application? {a.partner.name} is told you withdrew. You can apply again while the job is open.</span>
          <button type="button" className={`${s.danger} ${s.sm}`} disabled={busy} onClick={withdraw}>
            {busy ? 'Withdrawing…' : 'Withdraw'}
          </button>
          <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => setAsking(false)}>
            Keep It
          </button>
        </div>
      ) : (
        <div className={s.row}>
          {mayWithdraw && (
            <button type="button" className={`${s.secondary} ${s.sm}`} onClick={() => setAsking(true)}>
              Withdraw
            </button>
          )}
          <span className={s.spacer} />
          <Link href={conversationHref(a)} className={`${s.secondary} ${s.sm}`}>
            Messages
          </Link>
        </div>
      )}
    </article>
  );
}
