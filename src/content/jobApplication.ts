import { mfg } from './manufacturingApi';
import type { Internship } from './internship';
import { call, read } from './partnerPages';

/**
 * The candidate's side of an application (clp-api shared/hiring-guest-route.mjs), by their conversation's private link:
 * where it stands, the interview (pick one of the times offered) and the offer (accept or decline). No sign-in: the
 * link's token (`t`) proves it's them.
 */
export type Slot = { date: string; time: string };
export type ApplicationInterview = { id: string; kind: 'phone' | 'video' | 'in-person' | 'tryout'; date: string; time: string; minutes: number; place: string; status: 'invited' | 'booked'; slots: Slot[] };
export type ApplicationOffer = { pay: string; startDate: string; respondBy: string; note: string; sentAt: string; signedAt: string; declinedAt: string };
/** A past interview round to rate (two-way feedback): theirs stays hidden until the team gives theirs or 14 days pass. */
export type InterviewFeedback = { id: string; title: string; date: string; withName: string; mine: { ratings: number[]; text: string } | null; released: boolean; releaseOn: string };
/** The CLP Network: Open to Offers, and the roles other partners invited them to. */
export type NetworkInvite = { jobId: string; jobTitle: string; org: string; at: string };
export type Network = { open: boolean; invites: NetworkInvite[] };
export type Application = { job: { title: string; org: string }; stage: string; interview: ApplicationInterview | null; offer: ApplicationOffer | null; feedback?: InterviewFeedback[]; network?: Network; internship?: Internship | null };
/** What the candidate rates an interview on (clp-api feedback-rules CONTEXTS.interview.p, the admin's labels). */
export const RATE_QUESTIONS = ['Clear Communication', 'Respectful and On Time', 'Role Matched the Post', 'Overall Experience'];

const path = (id: string, action = '') => mfg(`/guest/hiring/${encodeURIComponent(id)}${action ? `/${action}` : ''}`);
export const getApplication = (id: string, t: string) => read<Application>(`${path(id)}?t=${encodeURIComponent(t)}`);
const post = (id: string, action: string, body: object) => call<Application>(path(id, action), { method: 'POST', body: JSON.stringify(body) });
export const pickTime = (id: string, t: string, interviewId: string, slot: Slot) => post(id, 'pick', { t, interviewId, ...slot });
export const acceptOffer = (id: string, t: string) => post(id, 'accept', { t });
export const declineOffer = (id: string, t: string, reason: string) => post(id, 'decline', { t, reason });
/** They withdraw before an offer is accepted (My Applications): the application closes. */
export const withdrawApplication = (id: string, t: string) => post(id, 'withdraw', { t });
export const rateInterview = (id: string, t: string, feedbackId: string, ratings: number[], text: string) =>
  call<{ row: InterviewFeedback }>(path(id, 'rate'), { method: 'POST', body: JSON.stringify({ t, feedbackId, ratings, text }) });

export const KIND_WORD: Record<ApplicationInterview['kind'], string> = { phone: 'Phone call', video: 'Video call', 'in-person': 'In person', tryout: 'Field session' };
/** "Tue, Dec 9" and "4:00 PM" (the times are the team's, Eastern). */
export const dayWord = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export const timeWord = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
export const setOpenToOffers = (id: string, t: string, on: boolean) =>
  call<{ network: Network }>(path(id, 'open-to-offers'), { method: 'POST', body: JSON.stringify({ t, on }) }).then((r) => r.network);
/** The conversation's id and token from its private link (/messages/?thread=…&t=…). */
export const linkParts = (link: string) => {
  const u = new URL(link, 'https://competelikepros.com');
  return { id: u.searchParams.get('thread') ?? '', t: u.searchParams.get('t') ?? '' };
};

/**
 * Voluntary self-ID (adults, after applying): the US EEO-1 categories, kept apart from the application and never shown
 * to the hiring team, reported only as totals (clp-api shared/self-id.mjs). Both questions optional.
 */
export const SELF_ID_GENDERS = ['Woman', 'Man', 'Another gender', 'Prefer not to say'];
export const SELF_ID_RACES = ['Hispanic or Latino', 'White', 'Black or African American', 'Asian', 'Native Hawaiian or Other Pacific Islander', 'American Indian or Alaska Native', 'Two or more races', 'Prefer not to say'];
export type SelfId = { gender: string; race: string };
export const saveSelfId = (id: string, t: string, s: SelfId) => call<{ saved: true }>(path(id, 'self-id'), { method: 'POST', body: JSON.stringify({ t, ...s }) });
