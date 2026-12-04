'use client';

import { useState } from 'react';
import { acceptOffer, dayWord, declineOffer, type Application, type ApplicationOffer } from '@/content/jobApplication';
import g from '../../pages/GuestMessages.module.css';
import s from './application.module.css';

type Props = { id: string; t: string; org: string; title: string; offer: ApplicationOffer; onClose: () => void; onDone: (app: Application, said: string) => void };

/**
 * Review Offer (the design's): the pay, start, answer-by day and the team's note; Accept (they're hired) or Decline
 * (with a reason if they want). The team sees the answer in the conversation.
 */
export default function OfferDialog({ id, t, org, title, offer, onClose, onDone }: Props) {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (work: () => Promise<Application>, said: string) => {
    setBusy(true);
    setError('');
    try {
      onDone(await work(), said);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your answer. Try again.');
      setBusy(false);
    }
  };
  const rows: [string, string][] = [
    ['Role', title],
    ['Pay', offer.pay],
    ['Start', offer.startDate ? dayWord(offer.startDate) : 'To agree with the team'],
    ...(offer.respondBy ? ([['Answer By', dayWord(offer.respondBy)]] as [string, string][]) : []),
  ];
  return (
    <div className={g.overlay} onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className={g.dialog} role="dialog" aria-modal="true" aria-label={`Offer from ${org}`}>
        <strong className={g.dialogTitle}>Offer From {org}</strong>
        <dl className={s.kv}>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {offer.note && <p className={s.letter}>{offer.note}</p>}
        {declining && (
          <textarea aria-label="Why you’re declining (optional)" rows={3} maxLength={300} placeholder="Why you’re declining (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
        )}
        {error && <p className={g.error}>{error}</p>}
        <div className={g.dialogActions}>
          {declining ? (
            <>
              <button type="button" className={g.secondary} disabled={busy} onClick={() => setDeclining(false)}>
                Back
              </button>
              <button type="button" className={g.danger} disabled={busy} onClick={() => void run(() => declineOffer(id, t, reason.trim()), `Thank you for the offer. I’m declining it${reason.trim() ? `: ${reason.trim()}` : '.'}`)}>
                {busy ? 'Sending…' : 'Decline Offer'}
              </button>
            </>
          ) : (
            <>
              <button type="button" className={g.secondary} disabled={busy} onClick={() => setDeclining(true)}>
                Decline
              </button>
              <button type="button" className={g.primary} disabled={busy} onClick={() => void run(() => acceptOffer(id, t), `I accept the offer for ${title}. Thank you!`)}>
                {busy ? 'Sending…' : 'Accept Offer'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
