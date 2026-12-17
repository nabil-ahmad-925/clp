export type TabId = 'about' | 'content' | 'experiences' | 'jobs' | 'parties' | 'partnerships' | 'reviews' | 'shop' | 'spaces' | 'news';
export const TAB_IDS: TabId[] = ['about', 'content', 'experiences', 'jobs', 'parties', 'partnerships', 'reviews', 'shop', 'spaces', 'news'];

/** A tab the page could show: its id, name, count and whether it has anything in it (About always has). */
export type TabCandidate = { id: TabId; label: string; count: number; filled: boolean };

/** Each tab's section on My Page (the Content tab is the "photos" section). */
const SECTION_OF: Record<TabId, string> = {
  about: 'about',
  content: 'photos',
  experiences: 'experiences',
  jobs: 'jobs',
  parties: 'parties',
  partnerships: 'partnerships',
  reviews: 'reviews',
  shop: 'shop',
  spaces: 'spaces',
  news: 'news',
};

/**
 * The tabs a partner page shows, in order: those with something in them that the partner didn't hide, A to Z (the
 * default) or in the partner's own order (My Page's `tabOrder: 'own'`, the order of `sections`). Visitors land on the
 * first. A page with every tab hidden or empty still shows About.
 */
export function pageTabs(candidates: TabCandidate[], sections: { id: string; on: boolean }[], order?: string): TabCandidate[] {
  const on = (id: TabId) => sections.find((x) => x.id === SECTION_OF[id])?.on !== false;
  const shown = candidates.filter((t) => t.filled && on(t.id));
  if (!shown.length) return candidates.filter((t) => t.id === 'about');
  if (order !== 'own') return [...shown].sort((a, b) => a.label.localeCompare(b.label));
  const place = (t: TabCandidate) => {
    const i = sections.findIndex((x) => x.id === SECTION_OF[t.id]);
    return i < 0 ? sections.length : i;
  };
  return [...shown].sort((a, b) => place(a) - place(b));
}

/** Each section's count, by My Page's section ids (sent to the editor's preview, for "Empty · hidden"). */
export const sectionCounts = (candidates: TabCandidate[]) => Object.fromEntries(candidates.map((t) => [SECTION_OF[t.id], t.filled ? t.count : 0]));
