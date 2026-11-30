import type { StudioDoc } from './wsStudio';
import { mfg } from './manufacturingApi';
import { call } from './partnerPages';
import { partnerCall } from './partnerSession';

/**
 * Share this design (the design studio's dialog and the shared design's page): clp-api shared/design-shares.mjs on the
 * Manufacturing API. The owner's link, who may open it and the people invited; a viewer's open and comments.
 */
export type ShareMode = 'invited' | 'org' | 'view';
export type ShareRole = 'view' | 'comment' | 'edit';
export type SharePerson = { e: string; role: ShareRole; st: 'sent' | 'joined'; at?: string };
export type Share = { designId: string; link: string; mode: ShareMode; people: SharePerson[]; comments: boolean };
export type ShareAction = { action: 'mode'; mode: ShareMode } | { action: 'comments'; on: boolean } | { action: 'invite' | 'role'; email: string; role: ShareRole } | { action: 'remove'; email: string } | { action: 'pictures'; mockups: { view: string; url: string }[] };
export type ShareComment = { id: string; by: string; name: string; text: string; at: string };
export type SharedDesign = { designId?: string; picturesAt?: string; name: string; itemId: string; itemName: string; owner: string; updatedAt: string; studio: StudioDoc; mockups: { view: string; url: string }[]; role: 'owner' | ShareRole; canComment: boolean; comments: ShareComment[] };

export const ROLE_WORDS: Record<ShareRole, string> = { view: 'Can view', comment: 'Can comment', edit: 'Can edit' };

const mine = (id: string) => mfg(`/my/design-shares/${encodeURIComponent(id)}`);
export const getShare = (designId: string) => partnerCall<{ share: Share }>(mine(designId)).then((r) => r.share);
export const changeShare = (designId: string, a: ShareAction) => partnerCall<{ share: Share; mailed?: boolean }>(mine(designId), { method: 'POST', body: JSON.stringify(a) });

/** A shared design: signed in (any account), else the public view-only link. */
export const openShared = (token: string, signedIn: boolean) =>
  (signedIn ? partnerCall<{ design: SharedDesign }>(mfg(`/my/shared-designs/${encodeURIComponent(token)}`)) : call<{ design: SharedDesign }>(mfg(`/design-shares/${encodeURIComponent(token)}`))).then((r) => r.design);
export const commentShared = (token: string, text: string) => partnerCall<{ comments: ShareComment[] }>(mfg(`/my/shared-designs/${encodeURIComponent(token)}`), { method: 'POST', body: JSON.stringify({ text }) }).then((r) => r.comments);
