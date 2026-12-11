'use client';

import { useState } from 'react';
import { type DraftOffer, answerOffer, fetchOffers } from '@/content/leagues';
import s from '../people.module.css';
import { useLoad } from '../useLoad';

const STATUS = { sent: ['Waiting for You', s.pillAmber], accepted: ['Accepted', s.pillGreen], declined: ['Declined', s.pillAmber] } as const;

/** Draft Offers: a team picked you in a paid league CLP approved; accept or decline. Shown only when there is one. */
export default function DraftOffers() {
  const { data, error, reload } = useLoad(fetchOffers);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (error || !data?.offers.length) return null;
  const answer = async (o: DraftOffer, accept: boolean) => {
    setBusy(o.id);
    setMsg(null);
    try {
      await answerOffer(o, accept);
      setMsg({ ok: true, text: accept ? `Accepted · ${o.team} adds you to their roster` : 'Offer declined' });
      reload();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message || 'That didn’t go through. Try again.' });
    } finally {
      setBusy('');
    }
  };
  return (
    <section className={s.card}>
      <strong className={s.cardTitle}>Draft Offers</strong>
      <p className={s.small}>A team in a league CLP approved for paid play drafted you. The pay is agreed in the offer and paid by the team.</p>
      {msg && <div className={msg.ok ? s.small : s.error}>{msg.text}</div>}
      {data.offers.map((o) => (
        <div key={o.id} className={s.list}>
          <div className={s.row}>
            <span className={s.spacer}>
              <strong>{`${o.team} · ${o.league}`}</strong>
              <br />
              <span className={s.small}>{`${o.athlete} · round ${o.round}, pick ${o.pick} · ${o.stipend} · ${o.games} · ${o.paidBy}`}</span>
            </span>
            <span className={`${s.pill} ${STATUS[o.status][1]}`}>{STATUS[o.status][0]}</span>
          </div>
          {o.ncaa && o.status === 'sent' && <p className={s.small}>You play NCAA sport. A paid contract can end your NCAA eligibility. Talk to your compliance office before you accept.</p>}
          {o.status === 'sent' && (
            <div className={s.row}>
              <button type="button" className={`${s.secondary} ${s.sm}`} disabled={Boolean(busy)} onClick={() => void answer(o, false)}>
                Decline
              </button>
              <button type="button" className={`${s.primary} ${s.sm}`} disabled={Boolean(busy)} onClick={() => void answer(o, true)}>
                Accept Offer
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
