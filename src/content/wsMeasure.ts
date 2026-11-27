import type { MMode, MTemplate } from '@/components/measure/types';
import { mfg } from './manufacturingApi';
import { PartnerApiError, call } from './partnerPages';
import { partnerCall } from './partnerSession';

/**
 * Made to measure (clp-api shared/measure-routes.mjs): the template CLP set for an item, a partner's team for it (the
 * people, their private links, the deadline, the lock) and a person's own private link (/measure/?id=…&p=…&t=…).
 * Values are inches and pounds; the form converts centimeters and kilograms.
 */
export type { MAdj, MField, MMode, MTemplate, Measure } from '@/components/measure/types';
export type MStatus = 'new' | 'sent' | 'open' | 'done' | 'std';
export type MEntry = { m: Record<string, number>; fit: string; z: string; grp: 'a' | 'y'; adj: Record<string, number> };
export type MPerson = MEntry & { id: string; n: string; no: string; c: string; st: MStatus; sent: number; rem: number; sentAt?: string; link: string };
export type MTeam = { id: string; itemId: string; itemName: string; mode: MMode; template: MTemplate; due: string; locked: boolean; unit: 'in' | 'cm'; version: number; people: MPerson[] };
/** What the partner sends for a person: their details, and what they entered for them (`enter`). */
export type MPersonIn = { id?: string; n: string; no: string; c: string; enter?: Partial<MEntry> & { ack?: boolean } };
export type MSend = { team: MTeam; sent: string[]; noEmail: string[]; failed: string[] };

export const mDone = (p: { st: MStatus }) => p.st === 'done' || p.st === 'std';
const mine = '/my/measure';

export const fetchTeam = (itemId: string) => partnerCall<{ team: MTeam | null }>(mfg(`${mine}?itemId=${encodeURIComponent(itemId)}`)).then((r) => r.team);
export const startTeam = (itemId: string) => partnerCall<{ team: MTeam }>(mfg(mine), { method: 'POST', body: JSON.stringify({ itemId }) }).then((r) => r.team);
export type TeamChange = { people?: MPersonIn[]; due?: string; unit?: 'in' | 'cm'; locked?: boolean };
export const saveTeam = (t: MTeam, change: TeamChange) =>
  partnerCall<{ team: MTeam }>(mfg(`${mine}/${t.id}`), { method: 'PUT', body: JSON.stringify({ version: t.version, ...change }) }).then((r) => r.team);
export const sendLinks = (t: MTeam, body: { ids?: string[]; remind?: boolean }) => partnerCall<MSend>(mfg(`${mine}/${t.id}/send`), { method: 'POST', body: JSON.stringify(body) });
/** A person as the API takes them back: only their own fields (never the link or status). */
export const personIn = (p: MPerson, enter?: MPersonIn['enter']): MPersonIn => ({ id: p.id, n: p.n, no: p.no, c: p.c, ...(enter ? { enter } : {}) });

/** A person's private link. */
export type MLink = { id: string; p: string; t: string };
export type MForm = MEntry & { first: string; no: string; itemName: string; due: string; mode: MMode; template: MTemplate; unit: 'in' | 'cm'; locked: boolean; status: MStatus };
export type MFormState = { status: 'ready'; form: MForm } | { status: 'invalid' };
const linkPath = (l: MLink) => mfg(`/measure/${encodeURIComponent(l.id)}/${encodeURIComponent(l.p)}`);
export const linkOk = (l: MLink) => /^[0-9a-f-]{36}$/.test(l.id) && /^p[0-9a-f]{10}$/.test(l.p) && /^[0-9a-f]{32}$/.test(l.t);

export async function fetchForm(l: MLink): Promise<MFormState> {
  if (!linkOk(l)) return { status: 'invalid' };
  try {
    return { status: 'ready', form: (await call<{ form: MForm }>(`${linkPath(l)}?t=${l.t}`)).form };
  } catch (err) {
    if (err instanceof PartnerApiError && err.status === 404) return { status: 'invalid' };
    throw err;
  }
}
export const sendForm = (l: MLink, entry: Partial<MEntry> & { ack?: boolean }) =>
  call<{ saved: { status: MStatus; z: string } }>(linkPath(l), { method: 'POST', body: JSON.stringify({ t: l.t, ...entry }) }).then((r) => r.saved);
