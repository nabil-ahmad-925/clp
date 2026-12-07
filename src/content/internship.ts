import { mfg } from './manufacturingApi';
import { call, read } from './partnerPages';

/**
 * The intern's side of an internship (clp-api shared/internship-guest.mjs), on their application's conversation link:
 * hours and goals, the evaluations their supervisor signed (they sign too), and the self-evaluation the team asked for.
 * Also the public check of a school copy's verify code (/verify/).
 */
export const COMPETENCIES = ['Reliability', 'Communication', 'Coaching / Technical Skill', 'Safety Awareness', 'Initiative', 'Teamwork', 'Professionalism', 'Learning Goals Progress'];
export const SCALE = ['Well below expectations', 'Below expectations', 'Meets expectations', 'Above expectations', 'Outstanding'];

type Signature = { name: string; on: string };
export type InternEval = {
  kind: 'mid' | 'fin';
  label: string;
  ratings: (number | null)[];
  evidence: string[];
  strengths: string;
  growth: string;
  recommendation: string;
  status: string;
  supervisor: Signature | null;
  intern: Signature | null;
  sentOn: string;
};
export type InternSelf = { status: string; requestedOn: string; ratings?: (number | null)[]; strengths?: string; growth?: string; reflection?: string; on?: string };
export type Internship = {
  school: string;
  credit: string;
  supervisor: string;
  start: string;
  end: string;
  hoursDone: number;
  hoursRequired: number;
  goals: { text: string; status: string; note: string }[];
  evals: InternEval[];
  self: InternSelf;
};
export type SelfEvalInput = { ratings: number[]; strengths: string; growth: string; reflection: string; name: string };

const path = (id: string, action: string) => mfg(`/guest/hiring/${encodeURIComponent(id)}/${action}`);
const post = (id: string, action: string, body: object) => call<{ internship: Internship }>(path(id, action), { method: 'POST', body: JSON.stringify(body) }).then((r) => r.internship);
export const signEvaluation = (id: string, t: string, kind: InternEval['kind'], name: string) => post(id, 'intern-sign', { t, kind, name });
export const sendSelfEvaluation = (id: string, t: string, input: SelfEvalInput) => post(id, 'self-eval', { t, ...input });

/** What a school copy's code stands for (GET /guest/verify/<code>). */
export type Verified = {
  code: string;
  what: string;
  name: string;
  org: string;
  role: string;
  school: string;
  credit: string;
  hoursDone: number;
  hoursRequired: number;
  evals: { label: string; status: string; supervisorOn: string; internOn: string; sentOn: string }[];
};
export const verifyCode = (code: string) => read<Verified>(mfg(`/guest/verify/${encodeURIComponent(code.trim().toUpperCase())}`));

/** "Dec 5, 2026". */
export const longDay = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');
