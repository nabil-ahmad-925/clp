import { ADMIN_URL, type PartnerPageData } from './partnerPages';

/**
 * My Page's live preview (the admin): the admin shows this site's partner page in a frame (its preview link with
 * `&embed=1`) and posts the unsaved edits to it, so the frame shows them as the partner types. The frame posts back each
 * tab's count. Only the fields below are taken, each checked; the API decides what the saved page shows.
 */
export const DRAFT_MESSAGE = 'clp-page-draft';
export const COUNTS_MESSAGE = 'clp-page-tabs';

const originOf = (address: string) => {
  try {
    return new URL(address).origin;
  } catch {
    return '';
  }
};
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * Whether a message's sender is CLP's admin: only its editor may change what the frame shows (another site framing a
 * preview link may not). A site running on this computer (`next dev`) also hears an admin running on it.
 */
export function isEditorOrigin(origin: string, siteOrigin: string, admin = ADMIN_URL) {
  if (origin && origin === originOf(admin)) return true;
  return LOCAL.test(siteOrigin) && LOCAL.test(origin);
}

type Draft = Partial<PartnerPageData>;

const str = (v: unknown, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : undefined);
const url = (v: unknown) => {
  const s = str(v, 2000);
  return s === undefined || s === '' || /^https?:\/\//i.test(s) ? s : undefined;
};
const strings = (v: unknown, max = 40) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, max) : undefined);
// A list of small records: only the named string fields of each (an image field must be a web address).
const records = <T,>(v: unknown, fields: string[], images: string[] = [], max = 40): T[] | undefined => {
  if (!Array.isArray(v)) return undefined;
  return v.slice(0, max).flatMap((x) => {
    if (!x || typeof x !== 'object') return [];
    const o = x as Record<string, unknown>;
    return [Object.fromEntries(fields.map((f) => [f, (images.includes(f) ? url(o[f]) : str(o[f])) ?? ''])) as T];
  });
};

/** The draft a message carries, checked field by field (anything else is dropped). */
export function readDraft(data: unknown): Draft | null {
  if (!data || typeof data !== 'object' || (data as { type?: unknown }).type !== DRAFT_MESSAGE) return null;
  const d = (data as { draft?: Record<string, unknown> }).draft;
  if (!d || typeof d !== 'object') return null;
  const out: Record<string, unknown> = {
    name: str(d.name, 100),
    short: str(d.short, 12),
    area: str(d.area, 80),
    category: str(d.category, 80),
    about: str(d.about, 2000),
    hero: url(d.hero),
    logo: url(d.logo),
    color: str(d.color, 7),
    color2: str(d.color2, 7),
    buttonColor: str(d.buttonColor, 7),
    buttonText: str(d.buttonText, 7),
    website: url(d.website),
    colorMode: d.colorMode === 'off' ? 'off' : d.colorMode === 'little' ? 'little' : undefined,
    tabOrder: d.tabOrder === 'own' ? 'own' : d.tabOrder === 'az' ? 'az' : undefined,
    partnerCategories: strings(d.partnerCategories),
    sports: strings(d.sports),
    highlights: strings(d.highlights, 6),
    socials: records(d.socials, ['network', 'href'], ['href'], 6),
    stats: records(d.stats, ['value', 'label'], [], 4),
    faq: records(d.faq, ['q', 'a'], [], 10),
    photos: records(d.photos, ['src', 'caption'], ['src'], 6),
    team: teamOf(d.team),
    sections: Array.isArray(d.sections)
      ? d.sections.flatMap((x) => (x && typeof x === 'object' && typeof (x as { id?: unknown }).id === 'string' ? [{ id: (x as { id: string }).id, on: (x as { on?: unknown }).on !== false }] : []))
      : undefined,
  };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as Draft;
}

/** Who Runs It as the public page shows it: youth-cleared people only (as the API does). */
function teamOf(v: unknown): PartnerPageData['team'] | undefined {
  if (!Array.isArray(v)) return undefined;
  return v.slice(0, 24).flatMap((x) => {
    if (!x || typeof x !== 'object') return [];
    const m = x as Record<string, unknown>;
    const checks = (strings(m.checks, 3) ?? []).filter((c): c is 'safesport' | 'background' | 'cpr' => ['safesport', 'background', 'cpr'].includes(c));
    if (!checks.includes('background') || !checks.includes('safesport')) return [];
    return [{ name: str(m.name, 60) ?? '', role: str(m.role, 40) ?? '', photo: url(m.photo) ?? '', bio: str(m.bio, 600) ?? '', instagram: str(m.instagram, 120) ?? '', runs: strings(m.runs, 6) ?? [], checks }];
  });
}
