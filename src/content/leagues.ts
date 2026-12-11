import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * Draft offers (clp-api shared/draft.mjs): a team in a league CLP approved for paid play picked the athlete; they accept
 * or decline here. Adults only. Pay is the team's (its payroll) or Stripe when CLP pays.
 */
export type DraftOffer = { id: string; league: string; team: string; athlete: string; stipend: string; games: string; paidBy: string; ncaa: boolean; round: number; pick: number; status: 'sent' | 'accepted' | 'declined'; at: string; version: number };

export const fetchOffers = () => partnerCall<{ offers: DraftOffer[] }>(mfg('/me/leagues'));
export const answerOffer = (o: DraftOffer, accept: boolean) => partnerCall<{ offer: DraftOffer }>(mfg('/me/leagues/answer'), { method: 'POST', body: JSON.stringify({ id: o.id, accept, version: o.version }) });
