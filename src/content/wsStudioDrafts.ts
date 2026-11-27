import type { StudioDoc } from './wsStudio';

/**
 * A guest's studio drafts, kept in this browser (one per item, the latest 12): read, written and deleted with storage
 * blocked or full handled (then kept for this visit only). Signing in as a partner moves them to the account
 * (components/account/syncAccount.ts), signing out forgets them.
 */
const KEY = 'clp-studio-drafts';
const MAX = 12;
export type LocalDraft = StudioDoc & { itemId: string; updated: number };
type All = Record<string, LocalDraft>;

let memory: All | null = null;
const listeners = new Set<() => void>();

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
    // Blocked or full: kept for this visit.
    memory = all;
  }
  listeners.forEach((f) => f());
}

export const localDrafts = (): LocalDraft[] => Object.values(readAll()).sort((a, b) => b.updated - a.updated);
export const localDraft = (itemId: string): LocalDraft | null => readAll()[itemId] ?? null;

export function keepLocalDraft(itemId: string, d: StudioDoc) {
  const all = { ...readAll(), [itemId]: { ...d, itemId, updated: Date.now() } };
  const keep = Object.values(all)
    .sort((a, b) => b.updated - a.updated)
    .slice(0, MAX);
  writeAll(Object.fromEntries(keep.map((x) => [x.itemId, x])));
}

export function dropLocalDraft(itemId: string) {
  const all = { ...readAll() };
  delete all[itemId];
  writeAll(all);
}

export function onLocalDrafts(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Signing out: the next person here starts with none. */
export function forgetStudioDrafts() {
  memory = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing kept.
  }
  listeners.forEach((f) => f());
}
