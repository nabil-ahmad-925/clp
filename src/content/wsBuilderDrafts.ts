import type { BuilderDoc } from '@/components/shop/builder/useBuilderState';

/**
 * A guest's product builder drafts, kept in this browser (one per item, the latest 12), with storage blocked or full
 * handled (then kept for this visit only). Signing in as a partner moves them to the account
 * (components/account/syncAccount.ts), signing out forgets them.
 */
const KEY = 'clp-builder-drafts';
const MAX = 12;
export type LocalBuilderDraft = BuilderDoc & { itemId: string; name: string; updated: number };
type All = Record<string, LocalBuilderDraft>;
let memory: All | null = null;

function readAll(): All {
  if (memory) return memory;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function writeAll(all: All) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
    memory = null;
  } catch {
    memory = all;
  }
}

export const localBuilderDrafts = (): LocalBuilderDraft[] => Object.values(readAll()).sort((a, b) => b.updated - a.updated);
export const localBuilderDraft = (itemId: string): LocalBuilderDraft | null => readAll()[itemId] ?? null;
export function keepLocalBuilderDraft(itemId: string, name: string, d: BuilderDoc) {
  const all = { ...readAll(), [itemId]: { ...d, itemId, name, updated: Date.now() } };
  writeAll(Object.fromEntries(Object.values(all).sort((a, b) => b.updated - a.updated).slice(0, MAX).map((x) => [x.itemId, x])));
}
export function dropLocalBuilderDraft(itemId: string) {
  const all = { ...readAll() };
  delete all[itemId];
  writeAll(all);
}
export function forgetBuilderDrafts() {
  memory = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing kept.
  }
}
