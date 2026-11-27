import { createDesign, deleteDesign, type BulkInput, type StudioDesign } from './bulk';
import { mfg } from './manufacturingApi';
import { call, retryBusy } from './partnerPages';
import { partnerCall } from './partnerSession';
import { licenseCodes } from './wsLicenses';
import { dropLocalDraft, localDrafts } from './wsStudioDrafts';
import type { StudioData } from '@/components/shop/studio/engine/types';
import type { Draft } from '@/components/shop/studio/useStudioState';

/**
 * The design studio's API (clp-api cart Lambda GET /wholesale-studio/<itemId> on the Manufacturing API, and the orders
 * Lambda's saved designs): an item's studio (print areas, look, library), and a partner's studio designs (saved
 * designs carrying `design.studio`, listed a page at a time by GET /my/designs?view=studio).
 */
export const loadStudio = (itemId: string) => retryBusy(() => call<StudioData>(mfg(`/wholesale-studio/${encodeURIComponent(itemId)}`)));

/** A saved design as My designs lists it. */
export type StudioRow = { id: string; itemId: string; name: string; color: string; layers: number; updatedAt: string };
/** What a studio design keeps (the API checks and caps it: clp-api shared/studio-doc.mjs). */
export type StudioDoc = Required<Pick<Draft, 'doc' | 'look' | 'color' | 'qty' | 'name'>> & { help: Draft['help'] };

export const myStudioDesigns = (cursor = '', itemId = '') =>
  retryBusy(() => partnerCall<{ items: StudioRow[]; nextCursor: string }>(`/my/designs?view=studio&limit=24${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}${itemId ? `&itemId=${encodeURIComponent(itemId)}` : ''}`));

/** One of them in full. */
export const myStudioDesign = (id: string) => retryBusy(() => partnerCall<{ items: { id: string; itemId: string; design: StudioDesign & { studio?: StudioDoc } }[] }>(`/my/designs?id=${encodeURIComponent(id)}`)).then((r) => r.items[0] ?? null);

const input = (itemId: string, min: number, d: StudioDoc): BulkInput =>
  ({ itemId, kind: 'saved', styles: [], qty: Math.max(1, min), priorities: [], mode: 'design', design: { base: d.color, wholesaleItem: itemId, studio: d } as unknown as StudioDesign }) as BulkInput;

/** Saves it as theirs: a new saved design, or the one it already is. */
export async function saveStudioDesign(id: string, itemId: string, min: number, d: StudioDoc) {
  if (!id) return (await createDesign(input(itemId, min, d))).id;
  await partnerCall(`/my/designs/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify({ ...input(itemId, min, d), licenseCodes: licenseCodes() }) });
  return id;
}

export const deleteStudioDesign = (id: string) => deleteDesign(id);

/**
 * Signing in: a guest's drafts in this browser become the partner's saved designs, then leave the browser. A member
 * who isn't a partner keeps them here (the studio's saved designs are for partners), and one that fails to save stays.
 */
export async function joinStudioDrafts() {
  for (const { itemId, doc, look, color, qty, name, help } of localDrafts()) {
    try {
      await saveStudioDesign('', itemId, 1, { doc, look, color, qty, name, help });
      dropLocalDraft(itemId);
    } catch (err) {
      if ((err as { status?: number }).status === 403) return;
    }
  }
}
