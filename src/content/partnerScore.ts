import { mfg } from './manufacturingApi';
import { read } from './partnerPages';

/**
 * A partner's "Candidates rate them" score (clp-api shared/feedback-scores.mjs): what candidates, volunteers and interns
 * said after interviews, shifts and placements. Sent only at CLP's public threshold (5+ released reviews by default),
 * else `score` is null and nothing shows.
 */
export type PartnerScore = { min: number; score: { value: number; count: number } | null };
export const fetchPartnerScore = (slug: string) => read<PartnerScore>(mfg(`/guest/partner-score/${encodeURIComponent(slug)}`));
