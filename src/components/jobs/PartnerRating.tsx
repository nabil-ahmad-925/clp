'use client';

import { useEffect, useState } from 'react';
import { fetchPartnerScore, type PartnerScore } from '@/content/partnerScore';
import s from './partnerRating.module.css';

/**
 * "Candidates rate them" under a partner's name (the job panel, their Open Roles). Shown only when CLP's public threshold
 * is met; while it loads, or when it can't be read, nothing shows (a score is extra, never a blocker).
 */
export default function PartnerRating({ slug }: { slug: string }) {
  const [got, setGot] = useState<{ slug: string; r: PartnerScore } | null>(null);
  useEffect(() => {
    let live = true;
    fetchPartnerScore(slug).then(
      (r) => live && setGot({ slug, r }),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [slug]);
  const score = got?.slug === slug ? got.r.score : null;
  if (!score) return null;
  const full = Math.round(score.value);
  return (
    <span className={s.rating} aria-label={`Candidates rate them ${score.value.toFixed(1)} out of 5 from ${score.count} reviews`}>
      <span className={s.stars} aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i <= full ? s.on : ''}>
            ★
          </span>
        ))}
      </span>
      <b>{score.value.toFixed(1)}</b>
      <span className={s.muted}>{`(${score.count}) · Candidates rate them`}</span>
    </span>
  );
}
