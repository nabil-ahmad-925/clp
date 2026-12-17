import config from './data/partnerConfig.json';
import type { Listing } from './listings';

/**
 * CLP Partner pages (clp-api partners-read/write): a partner's page at /partner/?p=<slug>, the directory of live
 * partners, the /partnerships/ list, the "Work with us" form, subscribers and verified reviews. Fetched in the browser
 * (the site is a static export; pages go live from the admin).
 */
const API_URL = process.env.NEXT_PUBLIC_LISTINGS_API_URL?.replace(/\/$/, '');

/**
 * The partner account types, as the Events & Bookings design has them (8). An account made before 2026-11-05 may hold
 * an old id (school, athlete…): `legacyTypes` names the type it merged into, and it's read as that everywhere.
 */
export const PARTNER_TYPES = config.types;
const LEGACY_TYPES: Record<string, string> = config.legacyTypes;
/** Today's id for a stored or linked type ("school" is "club"); '' when it's no type. */
export const partnerTypeId = (id?: string | null) => (!id ? '' : PARTNER_TYPES.some((t) => t.id === id) ? id : Object.hasOwn(LEGACY_TYPES, id) ? LEGACY_TYPES[id] : '');
export const partnerType = (id?: string | null) => PARTNER_TYPES.find((t) => t.id === partnerTypeId(id)) ?? PARTNER_TYPES[0];
export const PARTNER_SPORTS = config.sports;
export const COLLAB_TYPES = config.collabTypes;
export const collabLabel = (id: string) => COLLAB_TYPES.find((t) => t.id === id)?.label ?? 'Other';
export const PAGE_SECTIONS = config.sections;
/** The partner categories: each has its listing of partners (/portfolio/<category>-partners/). */
export const PARTNER_CATEGORIES = config.partnerCategories;
export const partnerCategoryHref = (id?: string) => PARTNER_CATEGORIES.find((c) => c.id === id)?.href;

/**
 * A partner's Donate button as the public page gets it (the API's publicDonations): where it goes (the partner's own
 * link, which CLP approved, never CLP's), the suggested amounts in dollars and the message. `taxDeductible`: CLP
 * verified their 501(c)(3) letter.
 * Null when it is off or the partner's type doesn't take donations.
 */
export type PartnerDonations = { provider: 'stripe' | 'paypal' | 'givebutter' | 'zeffy' | 'donorbox' | 'gofundme' | 'link'; link: string; amounts: number[]; custom: boolean; message: string; taxDeductible?: boolean };

/** A partner as a card (directory, Partnerships page, spotlight). */
export type PartnerCardData = {
  slug: string;
  type: string;
  name: string;
  short: string;
  mono: string;
  color: string;
  category: string;
  /** Its partner categories (PARTNER_CATEGORIES): the partner listings and listing pages it shows on. */
  partnerCategories: string[];
  area: string;
  sports: string[];
  logo: string;
  hero: string;
  about: string;
  rating: number | null;
  reviewCount: number;
  /** Where CLP put it on its categories' listings ({ <category>: 1… }, position 1 first); others follow. */
  positions?: Record<string, number>;
  /** The categories CLP features it on: first on those listings, marked "Featured". */
  featured?: string[];
  /** CLP's Feature star: the shop's first row and the home page's featured spots. */
  homeFeatured?: boolean;
  /** "CLP Verified": CLP approved every check for its role (set by the API only, never by the partner). */
  verified?: boolean;
  /** How many experiences it hosts (its published listings): the cards' "N Experiences". */
  experiences?: number;
};

/** Someone who runs the partner's sessions; CLP sets their checks (SafeSport, background check, CPR). */
export type PartnerTeamMember = { name: string; role: string; photo: string; bio?: string; instagram?: string; runs?: string[]; checks?: ('safesport' | 'background' | 'cpr')[] };
export const TEAM_CHECK_LABELS = { safesport: 'SafeSport trained', background: 'Background check', cpr: 'CPR & first aid' } as const;
/** A video on the Content tab, and where it plays from. */
/**
 * A video on the page's Content tab: its link, title, site and category (the albums' types: Events & Games, Behind the
 * Scenes, Highlights, Partnerships); `from`: the partner who posted it, on a page it was shared to.
 */
export type PartnerVideo = {
  id?: string;
  url: string;
  title: string;
  source: 'youtube' | 'instagram' | 'tiktok' | 'vimeo' | '';
  category?: string;
  from?: { name: string; slug: string };
  /** Its site's picture (TikTok, Vimeo, an imported YouTube video's). */
  thumb?: string;
};

export type PartnerPageData = PartnerCardData & {
  /** The Donate button (header and About tab), or null when the partner hasn't turned it on. */
  donations?: PartnerDonations | null;
  /** The partner's own Google Analytics and Meta Pixel IDs (their page only; content/partnerTags.ts), or null. */
  analytics?: { ga4: string; pixel: string } | null;
  highlights: string[];
  stats: { value: string; label: string }[];
  photos: { src: string; caption: string }[];
  team: PartnerTeamMember[];
  videos?: PartnerVideo[];
  /** How much of the partner's colour the page uses ("off": CLP's black and gold), and their second colour. */
  colorMode?: 'little' | 'off';
  color2?: string;
  /** The brand buttons' (Book a Session, the CLP Partner tag…) background and text: CLP's gold and white when empty. */
  buttonColor?: string;
  buttonText?: string;
  faq: { q: string; a: string }[];
  /** Press about them; one that is a CLP article carries its reading time (minutes). */
  press: { title: string; source: string; date: string; href: string; image: string; readingTime?: number }[];
  store: { title: string; sub: string };
  socials: { network: string; href: string }[];
  website: string;
  sections: { id: string; on: boolean }[];
  /** How many subscribed to the page (clp-api subscriptions). */
  subscribers: number;
  /** Opened with a preview link before the page is live. */
  preview: boolean;
  /** Opened with a valid preview link (live or not): My Page's preview frame may show the editor's edits. */
  previewLink?: boolean;
  /** The tabs' order: A to Z (the default) or the partner's own (the order of `sections`). */
  tabOrder?: 'az' | 'own';
  /** Its store on the shop: private (behind its password, until a date) or not, pick-up, and CLP's own (exclusive). */
  shop?: { private: boolean; until: string; pickup?: boolean; pickupNote?: string; exclusive?: boolean };
};

export type PartnerCollab = { id: string; title: string; brand: string; type: string; dates: string; description: string; image: string; link: string; live: boolean; createdAt: string };
/** A store product of the partner's (published and approved by CLP). */
export type PartnerProduct = {
  id: string;
  title: string;
  category: string;
  description: string;
  /** Its option groups ("Sizes", "Colors"), each with its own values; the shopper picks one in each (none: one size). */
  optionGroups: { kind: string; values: string[] }[];
  price: number;
  collection: string;
  /** The first photo (the front, on its card), and all of them. */
  image: string;
  images: string[];
  /** A photo of its back, when the store added one (the product page offers Front | Back). */
  backImage?: string;
  /** When the partner added it to their store (the "Newest" sort). */
  addedAt?: string;
};
/** A verified review: from a checked-in booking, or a shop order (`source: 'shop'`; `session` is its items). */
export type PartnerReviewData = { id: string; source?: 'booking' | 'shop'; rating: number; text: string; name: string; badge: string; session: string; date: string; reply?: { text: string; at: string }; createdAt: string };
export type PartnerArticle = { slug: string; path: string; title: string; excerpt: string; image: string; publishedAt: string; readingTime: number; categories: string[] };

export type PartnerPageResponse = {
  page: PartnerPageData;
  collabs: PartnerCollab[];
  products: PartnerProduct[];
  reviews: PartnerReviewData[];
  experiences: (Listing & { widgetId: string; listingType?: string })[];
  articles: PartnerArticle[];
};

export class PartnerApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** The API's code for it (NOT_CONFIRMED, EMAIL_EXISTS…), when it gave one. */
    public code?: string,
  ) {
    super(message);
  }
}

/** A call to the API. `timeoutMs`: how long it may take (15 s; longer for an upload on a slow connection). */
export async function call<T>(path: string, init?: RequestInit & { timeoutMs?: number }): Promise<T> {
  if (!API_URL) throw new PartnerApiError(0, 'Partner pages aren’t available right now.');
  const { timeoutMs = 15_000, ...rest } = init ?? {};
  let res: Response;
  try {
    // A path on the listings API, or a full address (the Manufacturing API's routes: content/manufacturingApi.ts).
    res = await fetch(/^https:\/\//.test(path) ? path : `${API_URL}${path}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
      ...rest,
      headers: { ...(rest.body ? { 'content-type': 'application/json' } : {}), ...(rest.headers as Record<string, string> | undefined) },
    });
  } catch {
    throw new PartnerApiError(0, 'Could not reach CLP. Check your connection and try again.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new PartnerApiError(res.status, body.error || 'Something went wrong. Please try again.', body.code);
  return body as T;
}

/** Waits before retrying a read the API turned away as busy (503/429: its Lambdas are at their concurrency limit). */
const BUSY_RETRIES_MS = [400, 1000, 2000];

/** Runs a read, trying again while the API turns it away as busy (503/429). */
export async function retryBusy<T>(run: () => Promise<T>): Promise<T> {
  for (const wait of BUSY_RETRIES_MS) {
    try {
      return await run();
    } catch (err) {
      if (!(err instanceof PartnerApiError) || (err.status !== 503 && err.status !== 429)) throw err;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  return run();
}

/** A read, retried while the API is busy. */
export const read = <T,>(path: string): Promise<T> => retryBusy(() => call<T>(path));

export const partnersEnabled = Boolean(API_URL);

/** A partner page with its tabs' content (a preview token opens one that isn't live yet). */
export const fetchPartnerPage = (slug: string, preview?: string | null) =>
  read<PartnerPageResponse>(`/partners/${encodeURIComponent(slug)}${preview ? `?preview=${encodeURIComponent(preview)}` : ''}`);

/** Live partners as cards (the directory), A to Z. */
export const fetchPartners = (params: { type?: string; sport?: string; q?: string } = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  // Each card's type as today's list has it, so every filter compares new ids.
  return read<{ items: PartnerCardData[] }>(`/partners${qs ? `?${qs}` : ''}`).then((r) => r.items.map((p) => ({ ...p, type: partnerTypeId(p.type) || p.type })));
};

/** The live partners, fetched once per visit and shared by every place that lists them. */
let livePartners: Promise<PartnerCardData[]> | null = null;
export const loadLivePartners = () => (livePartners ??= fetchPartners().catch(() => ((livePartners = null), [])));

export type LeadInput = { name: string; organization: string; email: string; onClp: boolean; collabType: string; idea: string; website?: string };
/** A "Work with us" idea, e-mailed to the partner and CLP. */
export const sendPartnerLead = (slug: string, lead: LeadInput) => call<{ sent: true }>(`/partners/${encodeURIComponent(slug)}/leads`, { method: 'POST', body: JSON.stringify(lead) });
/** Follows a page: its follower count after (the same e-mail counts once). */

export type ReviewEligibility = { canReview: boolean; reason?: 'not-partner' | 'reviewed' | 'not-checked-in' | 'not-delivered'; review?: PartnerReviewData; partner?: { name: string; slug: string; mono: string; live: boolean } };
/** Whether the guest of a booking (their link's token) may review it. */
export const reviewEligibility = (bookingId: string, token: string) => read<ReviewEligibility>(`/reviews/${encodeURIComponent(bookingId)}?token=${encodeURIComponent(token)}`);
export const sendReview = (bookingId: string, token: string, rating: number, text: string) =>
  call<{ review: PartnerReviewData }>('/reviews', { method: 'POST', body: JSON.stringify({ bookingId, token, rating, text }) });
/** A shop order's link: its checkout's id and token (or an older order's own token, no checkout). */
export type OrderLink = { orderId: string; checkoutId: string; token: string };
/** Whether the buyer of a partner's store order (its link) may review it: delivered or picked up, not reviewed yet. */
export const orderReviewEligibility = ({ orderId, checkoutId, token }: OrderLink) =>
  read<ReviewEligibility>(`/reviews/${encodeURIComponent(orderId)}?${new URLSearchParams({ ...(checkoutId ? { checkout: checkoutId } : {}), token })}`);
export const sendOrderReview = ({ orderId, checkoutId, token }: OrderLink, rating: number, text: string) =>
  call<{ review: PartnerReviewData }>('/reviews', { method: 'POST', body: JSON.stringify({ orderId, ...(checkoutId ? { checkoutId } : {}), token, rating, text }) });

export type PartnerApplicationInput = {
  name: string;
  email: string;
  phone?: string;
  partnerType: string;
  /** The type's specialty (Writer, Dietitian, Content creator…), when it has some. */
  specialty?: string;
  organization: string;
  area: string;
  sports: string[];
  website?: string;
  message?: string;
  /** Applying to write for CLP (Updates & News › Apply to Contribute). */
  contributor?: boolean;
};
/**
 * Applies to become a CLP Partner (clp-api partner-applications: the admin's sign-up page sends the same). No account is
 * made yet: once CLP approves it, the partner gets an e-mail with a temporary password and the sign-in link. `repeat`:
 * the address already has an application waiting (that one comes back). An address with an account gets 409.
 */
export const applyAsPartner = (input: PartnerApplicationInput) =>
  call<{ application: { id: string; email: string; status: string }; repeat?: boolean }>('/partner-applications', { method: 'POST', body: JSON.stringify(input) });

/** The admin, where approved partners sign in and manage their page. */
export const ADMIN_URL = (process.env.NEXT_PUBLIC_ADMIN_URL ?? 'https://d2v5g3qu3uuuvq.cloudfront.net').replace(/\/$/, '');
export const partnerSignInHref = `${ADMIN_URL}/login/`;

/** The Partnerships page: every live partner, and where a partner page that isn't available leads. */
export const PARTNERSHIPS_HREF = '/partnerships/';

/** The page's address on the site. */
export const partnerHref = (slug: string) => `/partner/?p=${encodeURIComponent(slug)}`;
