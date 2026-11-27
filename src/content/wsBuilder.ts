import { createDesign, type BulkInput, type StudioDesign } from './bulk';
import { retryBusy } from './partnerPages';
import { partnerCall } from './partnerSession';
import { dropLocalBuilderDraft, localBuilderDrafts } from './wsBuilderDrafts';
import type { BuilderDoc } from '@/components/shop/builder/useBuilderState';

/**
 * A partner's product builder designs: saved designs carrying `design.builder` (clp-api orders Lambda, checked by
 * shared/builder-doc.mjs), found by GET /my/designs?view=builder&itemId=, the design itself by ?id=.
 */
export type BuilderSaved = BuilderDoc & { name: string };
export type BuilderRow = { id: string; itemId: string; name: string; updatedAt: string };

export const myBuilderDesigns = (itemId = '') => retryBusy(() => partnerCall<{ items: BuilderRow[]; nextCursor: string }>(`/my/designs?view=builder&limit=10${itemId ? `&itemId=${encodeURIComponent(itemId)}` : ''}`));
export const myBuilderDesign = (id: string) => retryBusy(() => partnerCall<{ items: { id: string; itemId: string; design: StudioDesign & { builder?: BuilderSaved & { step?: string; visited?: string[] } } }[] }>(`/my/designs?id=${encodeURIComponent(id)}`)).then((r) => r.items[0] ?? null);

const input = (itemId: string, d: BuilderSaved): BulkInput => ({ itemId, kind: 'saved', styles: [], qty: 1, priorities: [], mode: 'design', design: { base: '#111111', wholesaleItem: itemId, builder: d } as unknown as StudioDesign }) as BulkInput;

/** Saves it as theirs: a new saved design, or the one it already is. */
export async function saveBuilderDesign(id: string, itemId: string, d: BuilderSaved) {
  if (!id) return (await createDesign(input(itemId, d))).id;
  await partnerCall(`/my/designs/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input(itemId, d)) });
  return id;
}

/** Signing in: a guest's builder drafts become the partner's saved designs (a member who isn't a partner keeps them). */
export async function joinBuilderDrafts() {
  for (const { itemId, tid, sel, ups, step, visited, name } of localBuilderDrafts()) {
    try {
      // Only uploads already on CLP's media go up (a guest's in-browser pictures stay in the draft).
      await saveBuilderDesign('', itemId, { tid, sel, ups: ups.filter((u) => /^https:/.test(u.src)), step, visited, name });
      dropLocalBuilderDraft(itemId);
    } catch (err) {
      if ((err as { status?: number }).status === 403) return;
    }
  }
}
