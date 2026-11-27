import type { El, Roster, View } from './engine/types';
import { newId, type Doc } from './useStudioState';

/**
 * Putting a design on another item (the design's Products › Edit): its layers by view name and spot, kept for this
 * tab while the other item's page opens, then fitted to that item's views (same name, else same spot, else its first
 * view). Pure apart from sessionStorage, which may be blocked (then nothing is carried).
 */
const KEY = 'clp-studio-carry';
type Carried = { to: string; views: { name: string; spot: string; els: El[] }[]; roster: Roster };

export function carry(to: string, views: View[], doc: Doc) {
  const c: Carried = { to, views: views.map((v) => ({ name: v.name, spot: v.spot, els: (doc.els[v.id] ?? []).filter((e) => e.k !== 'tpl') })).filter((x) => x.els.length), roster: doc.roster };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(c));
    return true;
  } catch {
    return false;
  }
}

/** The design carried to this item, fitted to its views (dropCarried once it's in the studio). */
export function takeCarried(itemId: string, views: View[]): Doc | null {
  let c: Carried | null = null;
  try {
    c = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
  if (!c || c.to !== itemId || !views.length) return null;
  return fit(c, views);
}

export function dropCarried(itemId: string) {
  try {
    if (JSON.parse(sessionStorage.getItem(KEY) ?? 'null')?.to === itemId) sessionStorage.removeItem(KEY);
  } catch {
    // Blocked: nothing was carried.
  }
}

export function fit(c: Pick<Carried, 'views' | 'roster'>, views: View[]): Doc {
  const els: Record<string, El[]> = {};
  for (const x of c.views) {
    const v = views.find((y) => y.name === x.name) ?? views.find((y) => y.spot === x.spot) ?? views[0];
    els[v.id] = [...(els[v.id] ?? []), ...x.els.map((e) => ({ ...e, id: newId() }))];
  }
  return { els, roster: c.roster };
}
