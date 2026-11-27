import { mfg } from './manufacturingApi';
import { PartnerApiError, call } from './partnerPages';

/**
 * An art owner's design approval from their e-mailed link (/license-approval/?id=…&t=…; clp-api shared/
 * license-approvals.mjs, no account): what they're asked to approve, and their answer.
 */
export type Approval = { id: string; status: 'waiting' | 'approved' | 'changes'; ref: string; itemName: string; mockup: string; partner: string; artName: string; owner: string; createdAt: string; decidedAt: string; note: string };
export type ApprovalState = { status: 'ready'; approval: Approval } | { status: 'invalid' };
export type ApprovalLink = { id: string; t: string };

const path = (id: string) => mfg(`/license-approvals/${encodeURIComponent(id)}`);

export async function fetchApproval(p: ApprovalLink): Promise<ApprovalState> {
  if (!/^[0-9a-f-]{36}$/.test(p.id) || !/^[0-9a-f]{32}$/.test(p.t)) return { status: 'invalid' };
  try {
    return { status: 'ready', approval: (await call<{ approval: Approval }>(`${path(p.id)}?t=${p.t}`)).approval };
  } catch (err) {
    if (err instanceof PartnerApiError && err.status === 404) return { status: 'invalid' };
    throw err;
  }
}

export const answerApproval = (p: ApprovalLink, decision: 'approve' | 'changes', note: string) =>
  call<{ approval: Approval }>(path(p.id), { method: 'POST', body: JSON.stringify({ t: p.t, decision, note }) }).then((r) => r.approval);
