import { type Application } from './jobApplication';
import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * A signed-in person's job search on CLP (/my-recruiting/): their applications (clp-api shared/me-applications.mjs),
 * Open to Offers, and a data deletion request to CLP Support (messages Lambda). Pick a time, the offer and Withdraw go
 * through the application's own conversation (content/jobApplication.ts, its private-link token `t`).
 */
export type MyApplication = Pick<Application, 'stage' | 'interview' | 'offer'> & {
  threadId: string;
  t: string;
  jobId: string;
  jobGone: boolean;
  appliedAt: string;
  closed: boolean;
  job: { title: string; org: string };
  partner: { name: string; slug: string; logo: string; color: string; mono: string };
};
export type MyApplications = { items: MyApplication[]; network: { open: boolean } };

export const fetchMyApplications = () => partnerCall<MyApplications>(mfg('/me/applications'));
export const setMyOpenToOffers = (on: boolean) =>
  partnerCall<{ network: { open: boolean } }>(mfg('/me/applications/open-to-offers'), { method: 'POST', body: JSON.stringify({ on }) }).then((r) => r.network);
export const requestDataDeletion = (text: string) =>
  partnerCall<{ link: string; threadId: string }>('/my/messages/privacy', { method: 'POST', body: JSON.stringify({ text }) });

/** The conversation of an application, on the site. */
export const conversationHref = (a: Pick<MyApplication, 'threadId' | 't'>) => `/messages/?thread=${encodeURIComponent(a.threadId)}&t=${encodeURIComponent(a.t)}`;

/** The design's five steps of an application, and where it is on them (-1: closed). */
export const STEPS = ['Applied', 'In Review', 'Interview', 'Offer', 'Hired'] as const;
export const stepOf = (stage: string) => STEPS.indexOf(stage as (typeof STEPS)[number]);

/** What needs them now: an offer to answer, or an interview time to pick. */
export const needsOf = (a: MyApplication) =>
  a.offer && !a.offer.signedAt && !a.offer.declinedAt && !a.closed ? 'offer' : a.interview?.status === 'invited' && a.interview.slots.length > 0 && !a.closed ? 'pick' : '';

/** "Dec 9, 2026" */
export const dateWord = (iso: string) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');
