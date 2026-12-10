import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * CLP's programs for members (/programs/): the Free Agent Program (clp-api shared/free-agent-member.mjs, /me/free-agent)
 * and the NIL Program (shared/nil-member.mjs, /me/nil). The API checks every rule; these are its answers' shapes.
 */
export type FaStatus = 'applied' | 'agreement' | 'listed' | 'paused' | 'ending' | 'ended' | 'declined';
export type FaAgent = { name: string; org?: string; email?: string; exclusive?: boolean; approves?: boolean };
export type FaMember = {
  id: string;
  version: number;
  status: FaStatus;
  kind: string;
  sports: { sport: string; position: string }[];
  level: string;
  levelNote: string;
  age: number;
  city: string;
  nationality: string;
  opps: string[];
  youth: boolean;
  checks: string;
  creds: string[];
  bio: string;
  agent: FaAgent | null;
  appliedAt: string;
  agreement: { term: number; signedAt: string; ends: string; noticeDays: number; tailMonths: number } | null;
  endsOn: string;
  declinedAt: string;
  reason: string;
};
export type FaIntro = {
  id: string;
  version: number;
  status: 'agent' | 'member' | 'approved' | 'declined' | 'signed' | 'closed';
  statusWords: string;
  partnerName: string;
  opp: string;
  pay: string;
  note: string;
  route: string;
  agentName: string;
  agentUntil: string;
  createdAt: string;
  messages: { from: string; by?: string; text: string; at: string }[];
  deal: { at: string; by: string } | null;
};
export type FaProgram = { kinds: string[]; levels: string[]; opps: string[]; terms: number[]; fees: { pct: number; min: number; tailMonths: number; refShare: number }; agentHours: number; noticeDays: number; reapplyDays: number; minAge: number };
export type FreeAgent = { member: FaMember | null; intros: FaIntro[]; program: FaProgram };
export type FaApplication = {
  kind: string;
  sports: { sport: string; position: string }[];
  level: string;
  levelNote: string;
  born: string;
  notInCollege: boolean;
  city: string;
  nationality: string;
  opps: string[];
  youth: boolean;
  creds: string[];
  bio: string;
  agent?: FaAgent;
};

const fa = (path = '') => mfg(`/me/free-agent${path}`);
const faPost = <T,>(path: string, body: object) => partnerCall<T>(fa(path), { method: 'POST', body: JSON.stringify(body) });
export const fetchFreeAgent = () => partnerCall<FreeAgent>(fa());
export const applyFreeAgent = (body: FaApplication) => faPost<{ member: FaMember }>('/apply', body);
export const signFreeAgent = (m: FaMember, term: number, signature: string) => faPost<{ member: FaMember }>('/sign', { term, signature, version: m.version });
export const cancelFreeAgent = (m: FaMember) => faPost<{ member: FaMember }>('/cancel', { version: m.version });
export const setFaAgent = (m: FaMember, agent: FaAgent | null) => faPost<{ member: FaMember }>('/agent', { agent, version: m.version });
export const answerIntro = (i: FaIntro, yes: boolean, reason = '') => faPost<{ intro: FaIntro }>(`/intros/${i.id}/${yes ? 'approve' : 'decline'}`, { reason, version: i.version });
export const messageIntro = (i: FaIntro, text: string) => faPost<{ intro: FaIntro }>(`/intros/${i.id}/message`, { text });

/** The design's five steps of the Free Agent Program. */
export const FA_STEPS: [FaStatus[], string][] = [
  [['applied'], 'Applied'],
  [['agreement'], 'CLP Approved'],
  [['listed', 'paused'], 'On the List'],
  [['ending'], 'Ending'],
  [['ended'], 'Ended'],
];

/* ---- NIL ---- */
export type NilStatus = 'member' | 'resign' | 'ending' | 'ended';
export type NilMember = {
  id: string;
  version: number;
  status: NilStatus;
  level: string;
  levelLabel: string;
  sport: string;
  state: string;
  followers: string;
  minor: boolean;
  name: string;
  accountName: string;
  age: number;
  born: string;
  turns18: string;
  guardian: { name: string } | null;
  school: string;
  agreement: { signedAt: string; signedBy: string; guardian: boolean } | null;
  resignWhy: string;
  payee: { kind: string; name: string; via: string; ready: boolean; why: string } | null;
  trustAcct: { type: string; inst: string; last4: string; custodian: string; at: string } | null;
  /** The state's minor-earnings trust rule: the % CLP deposits (performer law) or a notice (creator law). */
  trustRule: { name: string; pct: number; acct: string; notice: string } | null;
  joinedAt: string;
  endsOn?: string;
};
export type NilDeal = {
  id: string;
  version: number;
  campaignTitle: string;
  cat: string;
  brandName: string;
  status: string;
  statusWords: string;
  wait: string;
  waitWhy: string;
  deliv: string[];
  done: boolean[];
  content: { link: string; disc: boolean; at: string } | null;
  rounds: number;
  comp: { logo?: { status: string } };
  dispute: { why: string; side: string; decideBy: string } | null;
  trustNotice: string;
  purpose: string;
  createdAt: string;
  money: { fee: number; total: number; net: number; share: number } | null;
};
export type NilRules = {
  levels: { id: string; label: string; group: string }[];
  states: Record<string, { name: string; hs?: string; note?: string; noLogos?: boolean }>;
  fees: { campaignPct: number; sharePct: number };
  blocked: string[];
  noticeDays: number;
  trustAccountTypes: string[];
  changeRounds: number;
};
export type Nil = { member: NilMember | null; rules: NilRules };
export type NilJoin = {
  level: string;
  sport: string;
  state: string;
  school: string;
  followers: string;
  born?: string;
  minor?: { name: string; born: string };
  payee?: { kind: 'LLC'; name: string };
  signature: string;
};
export type Page<T> = { rows: T[]; total: number; page: number; pages: number; size: number };

const nil = (path = '') => mfg(`/me/nil${path}`);
const nilPost = <T,>(path: string, body: object) => partnerCall<T>(nil(path), { method: 'POST', body: JSON.stringify(body) });
export const fetchNil = () => partnerCall<Nil>(nil());
export const fetchNilDeals = (status: 'open' | 'done', page = 1) => partnerCall<Page<NilDeal>>(`${nil()}?view=deals&status=${status}&page=${page}`);
export const joinNil = (body: NilJoin) => nilPost<{ member: NilMember }>('/join', body);
export const resignNil = (m: NilMember, signature: string) => nilPost<{ member: NilMember }>('/sign', { signature, version: m.version });
export const updateNilProfile = (m: NilMember, body: { state: string; school: string; followers: string }) => nilPost<{ member: NilMember }>('/profile', { ...body, version: m.version });
export const cancelNil = (m: NilMember) => nilPost<{ member: NilMember }>('/cancel', { version: m.version });
export const saveTrust = (m: NilMember, body: { type: string; inst: string; last4: string; custodian: string; confirm: boolean }) => nilPost<{ member: NilMember }>('/trust', { ...body, version: m.version });
export const dealAction = (d: NilDeal, action: 'accept' | 'decline' | 'submit' | 'dispute', body: object = {}) => nilPost<{ deal: NilDeal }>(`/deals/${d.id}/${action}`, { ...body, version: d.version });

/** "$1,250" */
export const money = (n: number | undefined | null) => (typeof n === 'number' ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) : '');
