import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * CLP's combines, draft days, ID camps, showcases and testing days for a family (clp-api shared/combine-member.mjs):
 * upcoming events in their athletes' sports, and registering one of their own athletes. CLP checks the date of birth
 * at check-in and measures; it never rates. Fees are paid at check-in for now (no card payments online yet).
 */
export type Pay = { status: 'due' | 'paid' | 'sponsored' | 'free'; fee: number };
export type ClpEvent = {
  id: string;
  name: string;
  kind: string;
  sportLabel: string;
  date: string;
  time: string;
  venue: string;
  tests: string[];
  pay: 'athletes' | 'sponsored';
  fee: number;
  sponsor: string;
  adult: boolean;
  full: boolean;
  registered: { athleteId: string; name: string; bib: number; status: string; pay: Pay }[];
  canRegister: { id: string; name: string }[];
};

export const fetchClpEvents = () => partnerCall<{ events: ClpEvent[] }>(mfg('/me/combines'));
export const registerForEvent = (eventId: string, athleteId: string) =>
  partnerCall<{ reg: { athleteId: string; bib: number; pay: Pay } }>(mfg(`/me/combines/${eventId}/register`), { method: 'POST', body: JSON.stringify({ athleteId }) });

/** The family's own athlete's CLP Verified results, and their correction requests with CLP's answers. */
export type ResultRow = { seq: number; test: string; name: string; value: string; dev: string; event: string; date: string; trust: string; corrected: boolean };
export type MyResults = {
  athlete: { id: string; name: string };
  panel: { count: number; events: number; dob: { method: string; checked: string; verifier: string } | null; anth: ResultRow[]; perf: ResultRow[] } | null;
  requests: { id: string; seq: number; testName: string; value: string; note: string; status: 'open' | 'corrected' | 'declined'; answer: { note: string } | null; createdAt: string }[];
};
export const fetchMyResults = (athleteId: string) => partnerCall<MyResults>(mfg(`/me/combines?view=results&athlete=${encodeURIComponent(athleteId)}`));
export const askCorrection = (athleteId: string, seq: number, note: string) => partnerCall<{ request: { id: string } }>(mfg('/me/combines/corrections/new'), { method: 'POST', body: JSON.stringify({ athleteId, seq, note }) });
