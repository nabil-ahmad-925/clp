 import type { BookingPricing } from './bookingPrice';
import { signedInToken } from './partnerSession';
import type { CardButton, Cta, DirectoryFilter, DirectoryItem, Provider } from './types';
import display from './data/listingDisplay.json';
import kinds from './data/listingKinds.json';

/**
 * Directory cards added from the admin (clp-admin), stored in DynamoDB and served by the listings read API
 * (clp-api). The site is a static export, so they are fetched in the browser and shown next to the built-in cards.
 */
const API_URL = process.env.NEXT_PUBLIC_LISTINGS_API_URL?.replace(/\/$/, '');

/** The site's two menus and the facilities directories; every directory widget is one of them (its listings' `listingType`). */
export type ListingType = 'experiences' | 'resources' | 'facilities' | 'services';

/**
 * Widgets the admin can add cards to, by listing type: the directories behind the sport pages' "Learn More" tiles
 * (keep in sync with clp-api WIDGET_TYPES and the admin's scripts/sync-widgets.mjs).
 */
const WIDGET_TYPES: Record<number, ListingType> = {
  45: 'experiences', // Advancement & Workshops
  46: 'experiences', // Branded Activations
  47: 'experiences', // Camps & Tournaments
  6: 'experiences', // Groups & Private Lessons
  37: 'experiences', // Leagues & Social Clubs
  41: 'experiences', // Trips & Retreats
  48: 'experiences', // Volunteering & Open Play
  40: 'resources', // Dieting & Nutrition
  16: 'resources', // Injury Prevention & Recovery
  39: 'resources', // Mental Health & Resilience
  33: 'resources', // Strength & Conditioning
  10: 'facilities', // Facilities & Parks (Baseball & Softball)
  9: 'facilities', // Facilities & Parks (Basketball)
  42: 'facilities', // Facilities & Venues (Esports)
  8: 'facilities', // Facilities & Parks (Fútbol (Soccer))
  43: 'facilities', // Facilities & Clubs (Golfing)
  44: 'facilities', // Facilities & Parks (Pickleball)
  // The home page's service areas (ids of their own, see data/serviceDirectories.json).
  101: 'services', // Brand & Product Development
  102: 'services', // Content Creation & Licensing
  103: 'services', // Event & Project Management
  104: 'services', // Fundraising & Retailing
  105: 'services', // Nutrition & Performance Programming
  106: 'services', // Procurement & Logistics
  107: 'services', // Sports Tourism
};

/** Category names by widget, as the sport pages' tiles (and the admin) name them. */
const WIDGET_NAMES: Record<number, string> = {
  45: 'Advancement & Workshops',
  46: 'Branded Activations',
  47: 'Camps & Tournaments',
  6: 'Groups & Private Lessons',
  37: 'Leagues & Social Clubs',
  41: 'Trips & Retreats',
  48: 'Volunteering & Open Play',
  40: 'Dieting & Nutrition',
  16: 'Injury Prevention & Recovery',
  39: 'Mental Health & Resilience',
  33: 'Strength & Conditioning',
  10: 'Facilities & Parks',
  9: 'Facilities & Parks',
  42: 'Facilities & Venues',
  8: 'Facilities & Parks',
  43: 'Facilities & Clubs',
  44: 'Facilities & Parks',
  101: 'Brand & Product Development',
  102: 'Content Creation & Licensing',
  103: 'Event & Project Management',
  104: 'Fundraising & Retailing',
  105: 'Nutrition & Performance Programming',
  106: 'Procurement & Logistics',
  107: 'Sports Tourism',
};

/** A directory's category name ("Advancement & Workshops"), when it is one of the listing categories. */
export const categoryName = (widgetId: number | undefined) => (widgetId != null ? WIDGET_NAMES[widgetId] : undefined);

/**
 * The partner category (partnerConfig's partnerCategories) related to a listing page's category: its CLP Partners show
 * in the page's spotlight and "View All Partners" opens their listing.
 */
const WIDGET_PARTNER_CATEGORIES: Record<number, string> = {
  45: 'advancement-educational',
  46: 'athletes-brands-influencers',
  47: 'clubs-teams',
  6: 'performance-training-coaching',
  37: 'clubs-teams',
  41: 'travel-logistics',
  48: 'community-engagement-volunteering',
  40: 'dieting-nutrition',
  16: 'injury-prevention-recovery',
  39: 'injury-prevention-recovery',
  33: 'performance-training-coaching',
  10: 'facilities-parks',
  9: 'facilities-parks',
  42: 'facilities-parks',
  8: 'facilities-parks',
  43: 'facilities-parks',
  44: 'facilities-parks',
};
export const partnerCategoryOf = (widgetId: number | undefined) => (widgetId != null ? WIDGET_PARTNER_CATEGORIES[widgetId] : undefined);

/** The line under a listing page's heading, by category (the new design's listing page). */
const WIDGET_BLURBS: Record<number, string> = {
  45: 'Skill clinics, ID and showcase prep, coaching workshops and player development.',
  46: 'Brand-hosted pickups, pop-ups, fan events and sponsored experiences.',
  47: 'Day camps, ID camps and weekend tournaments from CLP partners and local programs.',
  6: 'Small-group sessions and one-on-one training with local coaches.',
  37: 'Pickup runs, rec leagues and social clubs for every level.',
  41: 'Travel programs, showcases and team retreats.',
  48: 'Give back, mentor or volunteer abroad. Or just show up and play: free games and drop-ins from CLP, partners and local facilities.',
  40: 'Sports dietitians, meal planning and fueling guides for players and parents.',
  16: 'Physical therapists, athletic trainers, recovery studios and prevention programs.',
  39: 'Sport psychologists, counselors and mindset programs for athletes and families.',
  33: 'Speed, strength and conditioning coaches, gyms and training plans.',
  10: 'Fields, courts and indoor spaces to book.',
  9: 'Fields, courts and indoor spaces to book.',
  8: 'Fields, courts and indoor spaces to book.',
  44: 'Fields, courts and indoor spaces to book.',
  43: 'Courses, ranges and clubs to play and practice.',
  42: 'Gaming centers, arenas and venues to play and compete.',
  101: 'Branding, marketing and sales, product development and websites for teams, clubs and sports brands.',
  102: 'Copywriting, graphic design, photography and video for athletes, teams and brands.',
  103: 'Event management, budgets, housing and sponsor coordination for tournaments and events.',
  104: 'Pop-up shops, direct mail, social media and earned-income campaigns that raise funds.',
  105: 'Nutrition counseling, performance testing, strength and conditioning and training programs.',
  106: 'Sourcing and purchasing, inventory, shipping and supply chain support for sports programs.',
  107: 'Hotels and logistics, venues, activities and dining for teams and fans on the road.',
};

/** A listing category's line under the page heading. */
export const categoryBlurb = (widgetId: number | undefined) => (widgetId != null ? WIDGET_BLURBS[widgetId] : undefined);

/** Whether a directory widget is an Experiences, Resources or Services category: its page uses the listing-page design. */
export const isListingWidget = (widgetId: number | undefined): widgetId is number =>
  widgetId != null && (WIDGET_TYPES[widgetId] === 'experiences' || WIDGET_TYPES[widgetId] === 'resources' || WIDGET_TYPES[widgetId] === 'services');

/** Whether a directory widget is a sport's facilities: its page uses the facilities design (Volunteering & Open Play). */
export const isFacilitiesWidget = (widgetId: number | undefined): widgetId is number => widgetId != null && WIDGET_TYPES[widgetId] === 'facilities';

/** A CLP partner in a listing page's spotlight (from the partner directory). */
export type SpotlightPartner = {
  name: string;
  href: string;
  image?: string;
  excerpt: string;
  /** Their rating ("★ 4.5 · 2 reviews"), if reviewed. */
  rating?: string;
  /** "3 Experiences", if they host any. */
  hosted?: string;
};

/**
 * What a listing page's directory shows besides its cards: its design (an Experiences or Resources category, or a
 * sport's facilities), its menu, category and the partner spotlight (none on facilities).
 */
export type ListingSetup = {
  kind: 'listing' | 'facilities';
  section: 'experiences' | 'resources' | 'services' | 'facilities';
  category: string;
  /** Its related partner category (see partnerCategoryOf). */
  partnerCategory?: string;
  /** The page's sport (a sport's page), whose partners its spotlight shows. */
  sport?: string;
};

/** The sport a listing page's heading starts with, as the pages spell it ("Fútbol(Soccer)", "Baseball and Softball"…). */
const TITLE_SPORT = /^(Baseball (?:&|and) Softball|Basketball|Esports|Fútbol ?\(Soccer\)|Golf(?:ing)?|Pickleball)\s+(.+)$/;

/**
 * A listing page's heading as the hero shows it, whatever the page data's own break: up to the category's "&" on the
 * first line and the rest on the second ("Fútbol (Soccer) Dieting &", "Nutrition Nearby"); a category without one has
 * the sport on the first line ("Basketball", "Branded Activations Nearby"); one line when no sport leads it.
 * Fútbol's Volunteering & Open Play keeps its "&" on the second line ("Fútbol (Soccer) Volunteering", "& Open Play Nearby").
 */
export const listingTitleLines = (title: string[]) => {
  const text = title.join(' ').replace(/\s+/g, ' ').trim();
  const m = text.match(TITLE_SPORT);
  if (!m) return [text];
  const sport = m[1].replace('Fútbol(', 'Fútbol (').replace(' and ', ' & ');
  const amp = m[2].indexOf(' & ');
  if (amp >= 0 && sport.startsWith('Fútbol') && m[2].startsWith('Volunteering & ')) return [`${sport} ${m[2].slice(0, amp)}`, m[2].slice(amp + 1)];
  if (amp >= 0) return [`${sport} ${m[2].slice(0, amp)} &`, m[2].slice(amp + 3)];
  // No "&": the category's first word joins the sport ("Golf Branded", "Activations Nearby").
  const [first, ...rest] = m[2].split(' ');
  return rest.length ? [`${sport} ${first}`, rest.join(' ')] : [sport, m[2]];
};

/** The search field's placeholder of a directory: "Search Advancement & Workshops…", else "Search <fallback>…". */
export const searchPlaceholder = (widgetId: number | undefined, fallback?: string) => {
  const name = categoryName(widgetId) ?? fallback?.replace(/\s+nearby$/i, '').trim();
  return name ? `Search ${name}…` : 'Search camps, clinics, programs…';
};

/** The `type=` of a widget's requests: the API answers with listings of that type only. */
const typeParam = (widgetId: number) => (WIDGET_TYPES[widgetId] ? `&type=${WIDGET_TYPES[widgetId]}` : '');

export type Listing = {
  id: string;
  /** Its category's widget (the API's answers have it). */
  widgetId?: string;
  provider?: Provider;
  /** What the price is for ("athlete": "$20 / athlete"), and the tag on its photo ("special-event"). */
  priceUnit?: string;
  kind?: string;
  cornerTag?: string;
  /** A CLP Partner's listing: the partner (their live page). */
  partner?: { name: string; slug: string };
  /** A CLP Partner's listing's own rating (its reviews' average, one decimal; null before any review) and reviews. */
  rating?: number | null;
  reviewCount?: number;
  /** The built-in card this listing replaces (listings imported from the site's own data). */
  sourceId?: string;
  title: string;
  subtitle: string;
  excerpt: string;
  bio: string;
  image: string;
  /** The popup photos, in order (up to 3). */
  bioImages: string[];
  tags: string[];
  priceMin?: number;
  priceMax?: number;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  /** Spots per day (none: no limit) and what to bring (CLP Partner and Compete Like Pros listings). */
  capacity?: number;
  /** "Waitlist when sold out": the hours a spot is held for the person it's offered to, and how spots go out (the next
   *  in line, everyone told and the first to book wins, or the host picks). None: no waitlist. */
  waitlist?: { claimHours: number; mode: 'next' | 'all' | 'pick' };
  whatToBring?: string[];
  /** A facility run by a city, county or state: "Permit Now" opens the permit request form (linking to `permitUrl`, its
   *  permit office's page, when it has one) and it isn't booked on CLP. */
  government?: boolean;
  permitUrl?: string;
  /** A service's card button (the project form or its details) and its text. */
  cardButton?: CardButton;
  buttons: Cta[];
  socials: { network: string; href: string }[];
};

/**
 * The When filter's months. A dated listing is in a month when its days overlap it (the month's next one: from today in
 * the current month, next year's when already past); a month-only listing (no dates) by its month tag. As the listings
 * API works it out (days are US Eastern).
 */
const MONTH_TAGS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The days of a month's next occurrence, or null when the value is no month. */
function monthRange(value: string) {
  const m = MONTH_TAGS.indexOf(value);
  if (m < 0) return null;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
  const year = Number(today.slice(0, 4));
  const current = Number(today.slice(5, 7)) - 1;
  const y = m < current ? year + 1 : year;
  return { from: m === current ? today : iso(new Date(Date.UTC(y, m, 1))), to: iso(new Date(Date.UTC(y, m + 1, 0))) };
}

/**
 * The Available time filter, with a directory's Date filter: parts of the day, matched by a listing's start time (as the
 * listings API does: clp-api shared/listings.mjs TIME_SLOTS).
 */
const TIME_SLOTS: Record<string, [string, string][]> = {
  'time-morning': [['05:00', '12:00']],
  'time-afternoon': [['12:00', '17:00']],
  'time-evening': [['17:00', '21:00']],
  // Over midnight.
  'time-night': [
    ['21:00', '24:00'],
    ['00:00', '05:00'],
  ],
};
export const START_TIME_FILTER: DirectoryFilter = {
  key: 'starttime',
  label: 'Start Time',
  options: [
    { value: 'time-morning', label: 'Morning (5 AM – 12 PM)' },
    { value: 'time-afternoon', label: 'Afternoon (12 PM – 5 PM)' },
    { value: 'time-evening', label: 'Evening (5 PM – 9 PM)' },
    { value: 'time-night', label: 'Night (9 PM – 5 AM)' },
  ],
};

/** Groups & Private Lessons and Leagues & Social Clubs (the other experiences say "Start Time"); facilities all say "Available Time". */
const AVAILABLE_TIME_WIDGETS = [6, 37];

/** The time filter of a directory: titled "Available Time" for those, "Start Time" for the rest. */
export function startTimeFilterFor(widgetId: number | undefined): DirectoryFilter {
  const available = widgetId != null && (AVAILABLE_TIME_WIDGETS.includes(widgetId) || WIDGET_TYPES[widgetId] === 'facilities');
  return available ? { ...START_TIME_FILTER, label: 'Available Time' } : START_TIME_FILTER;
}

/** Whether a card has a filter value: one of its tags, a part of the day it starts in (Available time), or (a month) one its dates fall in. */
export function hasValue(item: { tags: string[]; startDate?: string; endDate?: string; startTime?: string }, value: string) {
  const slot = TIME_SLOTS[value];
  if (slot) return Boolean(item.startTime) && slot.some(([from, to]) => item.startTime! >= from && item.startTime! < to);
  const month = item.startDate ? monthRange(value) : null;
  if (!month) return item.tags.includes(value);
  return item.startDate! <= month.to && (item.endDate ?? item.startDate!) >= month.from;
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Plain-text bio -> paragraphs (blank line = new paragraph, single line break kept), escaped. */
export const bioToHtml = (bio: string) =>
  bio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('');

/** A card from the API; `fallbackImage` is the built-in card's image, used if its own is missing or fails to load. */
export type AddedItem = DirectoryItem & { sourceId?: string; fallbackImage?: string };

/** A card from an API listing (the directories, a partner page's experiences). */
export const toItem = (l: Listing): AddedItem => ({
  id: l.id,
  // How it runs: its own kind, else its category's usual one.
  kind: l.kind ?? (l.widgetId ? (kinds.kindByWidget as Record<string, string | undefined>)[l.widgetId] : undefined),
  provider: l.provider,
  // Without a unit of its own, the price is for its category's usual one.
  priceUnit: l.priceUnit ?? (l.widgetId ? unitsFor(l.widgetId)[0] : undefined),
  cornerTag: l.cornerTag,
  partner: l.partner,
  rating: l.rating,
  reviewCount: l.reviewCount,
  sourceId: l.sourceId,
  tags: l.tags,
  priceMin: l.priceMin,
  priceMax: l.priceMax,
  startDate: l.startDate,
  endDate: l.endDate,
  startTime: l.startTime,
  endTime: l.endTime,
  capacity: l.capacity,
  waitlist: l.waitlist,
  whatToBring: l.whatToBring,
  government: l.government,
  permitUrl: l.permitUrl,
  listingType: l.widgetId ? listingTypeOf(Number(l.widgetId)) : undefined,
  cardButton: l.cardButton,
  image: l.image,
  subtitle: l.subtitle,
  title: l.title,
  excerpt: l.excerpt,
  bio: l.bio,
  bioHtml: bioToHtml(l.bio),
  // Without popup photos of its own, the popup shows the card image.
  bioImages: l.bioImages.length ? l.bioImages : l.image ? [l.image] : undefined,
  buttons: l.buttons.map((b) => ({ ...b, newTab: /^https?:/.test(b.href) })),
  socials: l.socials,
});

/** The directories' Sport filter (each sport page presets it to its sport). */
export const SPORT_FILTER = 'extra-one';
/** The services areas' Service filter (the "Start a New Project" form's services). */
export const SERVICE_FILTER = 'service';

/** A directory widget's listing type (the site menu it is under), or undefined for widgets without listings. */
export const listingTypeOf = (widgetId: number): ListingType | undefined => WIDGET_TYPES[widgetId];

/** Whether a directory widget loads its cards from the listings API (the page shows a loader until it answers). */
export const listingsEnabled = (widgetId: number | undefined): widgetId is number =>
  Boolean(API_URL) && widgetId != null && Object.hasOwn(WIDGET_TYPES, widgetId);

/** After this long the page stops waiting and shows its built-in cards. */
const TIMEOUT_MS = 4000;
/**
 * A directory page's first load waits longer (a cold API answers slowly, and its first answer brings every filter's
 * counts): giving up early would show the built-in cards instead of the page's real listings.
 */
export const FIRST_LOAD_TIMEOUT_MS = 15_000;

/** Filter groups as the API takes them: "a|b,c||d" (groups by "|", a group's values by ","). */
const encodeGroups = (groups: string[][]) => groups.map((g) => g.join(',')).join('|');

/** One GET of the listings API. Nothing is cached: every call asks the API (the browser too: no-store). */
function get<T>(path: string, timeoutMs = TIMEOUT_MS): Promise<T> {
  return fetch(`${API_URL}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) }).then((res) =>
    res.ok ? (res.json() as Promise<T>) : Promise.reject(new Error(`listings API ${res.status}`)),
  );
}

const filtersParam = (groups: string[][]) => `filters=${encodeURIComponent(encodeGroups(groups))}`;

/** The API's orders: newest first (the directory's "Recommended"), by price-range tags, or by next month from now. */
export type ListingsSort = 'recommended' | 'price-asc' | 'price-desc' | 'soonest';

/**
 * How a list is asked for besides its filter groups: `q` searches the title, subtitle and excerpt (every word must be
 * found), `loc` a place among the tags (a city or destination starting with it), `sort` orders it, `providers` keeps
 * the listings of those providers (any of them). The API ignores case and accents.
 */
/** `ids`: only these listings (a directory's Saved, at most 100; [] finds none). */
export type ListingsOptions = { q?: string; loc?: string; sort?: ListingsSort; providers?: Provider[]; ids?: string[]; timeoutMs?: number };

/** The search, location, provider and saved ids of a request (lists and counts alike). */
const searchParam = ({ q, loc, providers, ids }: ListingsOptions = {}) =>
  (q?.trim() ? `&q=${encodeURIComponent(q.trim())}` : '') +
  (loc?.trim() ? `&loc=${encodeURIComponent(loc.trim())}` : '') +
  (providers?.length ? `&provider=${providers.join(',')}` : '') +
  (ids ? `&ids=${ids.map(encodeURIComponent).join(',')}` : '');

const listPath = (widgetId: number, groups: string[][], facets: number[], limit: number, cursor?: string, options: ListingsOptions = {}) =>
  `/listings?widget=${widgetId}${typeParam(widgetId)}&${filtersParam(groups)}${facets.length ? `&facets=${facets.join(',')}` : ''}&limit=${limit}` +
  searchParam(options) +
  (options.sort && options.sort !== 'recommended' ? `&sort=${options.sort}` : '') +
  (cursor ? `&cursor=${encodeURIComponent(cursor)}` : '');

/** The API's largest page; widgets without "Load More" read every page of this size. */
export const MAX_PAGE = 100;

/** Per-option counts of one filter group, counted with the other groups applied. */
export type Facet = { total: number; counts: Record<string, number> };
/**
 * Listings loaded so far (one or more pages, newest first). `total` counts every match; `nextCursor` continues the
 * list (null: everything is loaded).
 */
export type ListingsResult = { items: AddedItem[]; total: number; facets: Record<number, Facet>; nextCursor: string | null; limit: number };

type ListingsResponse = { items: Listing[]; total?: number; facets?: Record<string, Facet>; nextCursor: string | null; limit: number };
const toResult = (data: ListingsResponse): ListingsResult => ({
  items: data.items.map(toItem),
  total: data.total ?? data.items.length,
  facets: Object.fromEntries(Object.entries(data.facets ?? {}).map(([g, f]) => [Number(g), f])),
  nextCursor: data.nextCursor ?? null,
  limit: data.limit,
});

/** Every page after the first one (widgets that show all their cards at once). */
async function rest(widgetId: number, groups: string[][], first: ListingsResult, options?: ListingsOptions): Promise<ListingsResult> {
  let result = first;
  while (result.nextCursor) result = await moreListings(widgetId, groups, result, undefined, options);
  return result;
}

/**
 * The first page of a widget's published listings matching the filter groups (any value of each non-empty group),
 * filtered (and searched, see ListingsOptions) by the API in DynamoDB, newest first; with the total and the counts of
 * the `facets` groups. `limit` omitted: every page is loaded. Rejects when the API fails or is slow.
 */
export const queryListings = (widgetId: number, groups: string[][], facets: number[] = [], limit?: number, options?: ListingsOptions) =>
  get<ListingsResponse>(listPath(widgetId, groups, facets, limit ?? MAX_PAGE, undefined, options), options?.timeoutMs)
    .then(toResult)
    .then((r) => (limit === undefined ? rest(widgetId, groups, r, options) : r));

/**
 * How many published listings match the filter groups and search (the "Show N results" of a filter panel), counted by
 * the API.
 */
/** One published listing by its link. Rejects when it isn't on the site. */
export const fetchListing = (widgetId: string, id: string) => get<{ item: Listing }>(`/listings/${encodeURIComponent(widgetId)}/${encodeURIComponent(id)}`).then((r) => r.item);

/** An option added in the admin to a directory's filter (e.g. a new Service), next to the page's own ones. */
export type AddedOption = { key: string; value: string; label: string };

/** The options added in the admin to a directory's filters. */
export const addedOptions = (widgetId: number) => get<{ options: AddedOption[] }>(`/filter-options?widget=${widgetId}`).then((r) => r.options);

export const countListings = (widgetId: number, groups: string[][], options?: ListingsOptions) =>
  get<{ total: number }>(`/listings?widget=${widgetId}${typeParam(widgetId)}&${filtersParam(groups)}${searchParam(options)}&count=1`).then(
    (r) => r.total,
  );

/**
 * One page of listings after `cursor` (the `nextCursor` of the page before it), with the same filters, search and sort
 * as the first page: `nextCursor` continues to the page after (null: it's the last one).
 */
export const listingsPage = (widgetId: number, groups: string[][], cursor: string, limit: number, options?: ListingsOptions) =>
  get<ListingsResponse>(listPath(widgetId, groups, [], limit, cursor, options)).then((data) => {
    const page = toResult(data);
    return { items: page.items, nextCursor: page.nextCursor };
  });

/** `loaded` with the next page appended (the same filters, search and sort; `limit` items, by default the first page's size). */
export async function moreListings(
  widgetId: number,
  groups: string[][],
  loaded: ListingsResult,
  limit = loaded.limit,
  options?: ListingsOptions,
): Promise<ListingsResult> {
  if (!loaded.nextCursor) return loaded;
  const page = toResult(await get<ListingsResponse>(listPath(widgetId, groups, [], limit, loaded.nextCursor, options)));
  // A listing can't repeat across pages, but one added meanwhile must not show twice either.
  const seen = new Set(loaded.items.map((i) => i.id));
  return { ...loaded, items: [...loaded.items, ...page.items.filter((i) => !seen.has(i.id))], nextCursor: page.nextCursor };
}

// --- Booking requests ("Book Now"; the bookings API, clp-api src/bookings.mjs) ---------------------------------------

/**
 * Whether a listing is booked on CLP ("Book Now"), as the bookings API decides: CLP's own and its partners' listings,
 * and every facility (one without a partner through CLP). Never a government facility (it needs a permit) or a service
 * (its card starts a project or shows its details). Others link out.
 */
export const isBookable = (item: Pick<DirectoryItem, 'provider' | 'government' | 'listingType'>) =>
  !item.government && item.listingType !== 'services' && (item.provider === 'partner' || item.provider === 'clp' || item.listingType === 'facilities');

/**
 * What a card shows besides the listing's fields (listingDisplay.json, shared with the admin and the API): the units a
 * category's prices are for (its first the usual one) and the tags a listing may show on its photo.
 */
export const unitsFor = (widgetId: string | number): string[] => (display.unitsByWidget as Record<string, string[]>)[String(widgetId)] ?? display.otherUnits;
export const unitLabel = (id: string) => display.priceUnits.find((u) => u.id === id)?.label ?? id;
export const cornerTagLabel = (id: string) => display.cornerTags.find((t) => t.id === id)?.label ?? '';

/** A listing's age rule from its Age tags, as the bookings API reads it: adults only (18+ / 21+), kids only, or all. */
export type AgePolicy = { kind: 'adult'; minAge: number } | { kind: 'youth' } | { kind: 'all' };
export function agePolicy(tags: string[]): AgePolicy {
  const adult = tags.includes('adults-21') ? 21 : tags.includes('adults-18') ? 18 : null;
  const youth = tags.some((t) => ['toddlers-2-4', 'youth-5-12', 'teens-13-17'].includes(t));
  if (adult && !youth) return { kind: 'adult', minAge: adult };
  if (youth && !adult) return { kind: 'youth' };
  return { kind: 'all' };
}

export type BookingRequest = {
  widgetId: number;
  listingId: string;
  /** The day ("YYYY-MM-DD"). */
  date: string;
  adults: number;
  kids: number;
  name: string;
  email: string;
  phone?: string;
  notes?: string;
  waiver: boolean;
  guardian?: boolean;
  ageConfirmed?: boolean;
  /** Left empty by people (a field they don't see). */
  website?: string;
};
/** A booking as its guest sees it (the "Book Now" answer, and their booking page). */
export type BookingConfirmation = {
  id: string;
  listingTitle: string;
  listingSubtitle?: string;
  date: string;
  startTime?: string;
  endTime?: string;
  adults: number;
  kids: number;
  people: number;
  pricePer?: number;
  total?: number;
  /** The host's Pricing & Fees lines (none on free bookings and CLP's own). */
  subtotal?: number;
  discount?: number;
  discountLabel?: string;
  fee?: number;
  feeBy?: 'absorb' | 'pass';
  name: string;
  email: string;
  status: 'requested' | 'confirmed' | 'cancelled';
  cancelledBy?: 'guest' | 'host';
  /** A host's weather call: why it was cancelled and what the guest gets (refund, credit, or they choose), or the day it moved from. */
  resolution?: 'refund' | 'credit' | 'choice';
  cancelReason?: 'weather';
  movedFrom?: string;
  /** The last day it can be cancelled for free ("YYYY-MM-DD"), and whether the guest can cancel it now. */
  cancelBy: string;
  canCancel: boolean;
  /** Where to go (confirmed bookings): the exact address and check-in instructions, private to booked guests. */
  address?: string;
  checkInInstructions?: string;
};

/** A new booking (booked at once) and the token of the guest's own page (/booking/?id=…&token=…). */
export type NewBooking = { booking: BookingConfirmation; token: string };

/** The free-cancellation deadline's time on its last day (as the bookings API counts days, in US Eastern time). */
export const CANCEL_TIME = '11:59 PM ET';

/** The guest's own booking page (see or cancel it). */
export const bookingPageHref = (id: string, token: string) => `/booking/?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`;

/** Google Maps directions to an address. */
export const directionsHref = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

/** Books a day; rejects with the API's message (e.g. "Pick one of the listed dates."). */
export async function requestBooking(request: BookingRequest): Promise<NewBooking> {
  if (!API_URL) throw new Error('Booking isn’t available right now.');
  // Signed in: the token goes along, so the host's member or partner discount applies (the API checks it).
  const token = await signedInToken();
  const res = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(request),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || (res.status === 429 ? 'Too many requests. Please try again in a minute.' : 'Could not send your request. Please try again.'));
  return { booking: body.booking as BookingConfirmation, token: body.token as string };
}

// --- Listing claims ("Claim this listing" on Community listings; the claims API, clp-api src/claims.mjs) -------------

export type ClaimRequest = {
  widgetId: number;
  listingId: string;
  name: string;
  email: string;
  organization: string;
  /** One of CLAIM_ROLES. */
  role: string;
  phone?: string;
  website?: string;
  message?: string;
  authorized: boolean;
};
export type ClaimConfirmation = { id: string; status: string; listingTitle: string; email: string; createdAt: string };

/**
 * Sends a claim: the API keeps it and e-mails the listing's owner and CLP. Claiming the same listing again within a
 * day answers with the first claim. Rejects with the API's message (e.g. "Enter a valid work email.").
 */
export async function requestClaim(request: ClaimRequest): Promise<ClaimConfirmation> {
  if (!API_URL) throw new Error('Claiming isn’t available right now.');
  let res: Response;
  try {
    res = await fetch(`${API_URL}/claims`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error('Could not send your claim. Check your connection and try again.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || (res.status === 429 ? 'Too many claims. Please try again in an hour.' : 'Could not send your claim. Please try again.'));
  return body.claim as ClaimConfirmation;
}

/** Spots left each day (null capacity: no limit), and the host's fee and discount (null: CLP's own, or not known). */
export type Availability = { capacity: number | null; left: Record<string, number>; pricing?: BookingPricing | null };
/** Never throws: without an answer, no limit is shown. */
export async function fetchAvailability(widgetId: number, listingId: string, dates: string[]): Promise<Availability> {
  if (!API_URL || dates.length === 0) return { capacity: null, left: {} };
  try {
    const qs = new URLSearchParams({ widget: String(widgetId), listing: listingId, dates: dates.slice(0, 62).join(',') });
    const res = await fetch(`${API_URL}/bookings/availability?${qs}`, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return { capacity: null, left: {} };
    return await res.json();
  } catch {
    return { capacity: null, left: {} };
  }
}

/** The guest's booking, by the link in their e-mails; null when the link isn't valid. */
export async function fetchGuestBooking(id: string, token: string): Promise<BookingConfirmation | null> {
  if (!API_URL) throw new Error('Bookings aren’t available right now.');
  const res = await fetch(`${API_URL}/bookings/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
  if (res.status === 404) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Could not load your booking. Please try again.');
  return body.booking as BookingConfirmation;
}

/** The guest cancels their booking (free up to 2 days before); rejects with the API's message (e.g. too late). */
export async function cancelGuestBooking(id: string, token: string): Promise<BookingConfirmation> {
  if (!API_URL) throw new Error('Bookings aren’t available right now.');
  const res = await fetch(`${API_URL}/bookings/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token }),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Could not cancel your booking. Please try again.');
  return body.booking as BookingConfirmation;
}

// --- Waitlists (a sold-out day of a listing with its waitlist on; the bookings API) ---------------------------------

/** A place in a day's line, as its person sees it (the join answer and their waitlist page). */
export type WaitlistPlace = {
  id: string;
  listingTitle: string;
  listingSubtitle?: string;
  date: string;
  startTime?: string;
  endTime?: string;
  people: number;
  partial: boolean;
  name: string;
  email: string;
  status: 'waiting' | 'offered' | 'booked' | 'expired' | 'removed' | 'left' | 'closed';
  /** Their place in line, from 1 (waiting or offered). */
  position?: number;
  /** Spots held for them, until when. */
  offeredSpots?: number;
  offerExpiresAt?: string;
  bookingId?: string;
  claimHours?: number;
  mode?: 'next' | 'all' | 'pick';
  pricePer?: number;
  ages: { kind: 'adult'; minAge: number } | { kind: 'youth' } | { kind: 'all' };
};
export type JoinedWaitlist = { waitlist: WaitlistPlace; token: string };
export type WaitlistJoin = {
  widgetId: number | string;
  listingId: string;
  date: string;
  people: number;
  name: string;
  email: string;
  phone?: string;
  /** Offer me part of my group: fewer spots when that's all that opens. */
  partial?: boolean;
  website?: string;
};

/** The person's own waitlist page (/booking/?waitlist=…&token=…). */
export const waitlistPageHref = (id: string, token: string) => `/booking/?waitlist=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`;

const waitlistCall = async <T,>(path: string, init: RequestInit | undefined, fallback: string): Promise<T> => {
  if (!API_URL) throw new Error('The waitlist isn’t available right now.');
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(15_000), ...init });
  } catch {
    throw new Error('Could not reach CLP. Check your connection and try again.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || (res.status === 429 ? 'Too many requests. Please try again in a minute.' : fallback)), { status: res.status, code: body.code as string | undefined });
  return body as T;
};
const postJson = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

/** Joins a full day's waitlist (the same e-mail again answers with its place). Rejects with the API's message. */
export const joinWaitlist = (request: WaitlistJoin) => waitlistCall<JoinedWaitlist>('/bookings/waitlist', postJson(request), 'Could not join the waitlist. Please try again.');

/** Their place in line, by the link in their e-mails; null when the link isn't valid. */
export async function fetchWaitlistPlace(id: string, token: string): Promise<WaitlistPlace | null> {
  try {
    return (await waitlistCall<{ waitlist: WaitlistPlace }>(`/bookings/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`, undefined, 'Could not load your place in line. Please try again.')).waitlist;
  } catch (err) {
    if ((err as { status?: number }).status === 404) return null;
    throw err;
  }
}

/** Books the spots held for them (or, first to book wins, the open ones). */
export const claimWaitlistSpot = (
  id: string,
  token: string,
  request: { adults: number; kids: number; waiver: boolean; guardian?: boolean; ageConfirmed?: boolean; notes?: string },
) => waitlistCall<NewBooking>(`/bookings/${encodeURIComponent(id)}/claim`, postJson({ token, ...request }), 'Could not book your spot. Please try again.');

/** Leaves the line. */
export const leaveWaitlist = async (id: string, token: string) =>
  (await waitlistCall<{ waitlist: WaitlistPlace }>(`/bookings/${encodeURIComponent(id)}/cancel`, postJson({ token }), 'Could not leave the waitlist. Please try again.')).waitlist;

/**
 * Which listings are sold out with their waitlist open ("<widgetId>.<id>" -> people waiting): every day they offer is
 * full. Only listings with a waitlist are asked about. Never throws: without an answer, none is.
 */
export async function fetchSoldOut(listings: { widgetId: number | string; id: string }[]): Promise<Record<string, { waiting: number }>> {
  const keys = [...new Set(listings.map((l) => `${l.widgetId}.${l.id}`))].slice(0, 60);
  if (!API_URL || !keys.length) return {};
  try {
    const res = await fetch(`${API_URL}/bookings/sold-out?listings=${encodeURIComponent(keys.join(','))}`, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return {};
    return ((await res.json()).items ?? {}) as Record<string, { waiting: number }>;
  } catch {
    return {};
  }
}

// The places this device joined ("<widgetId>.<id>" -> place), so a card shows "You're #N on the waitlist".
const JOINED_KEY = 'clp-waitlists';
export type SavedPlace = { id: string; token: string; position: number; date: string; at: string };
export function savedPlaces(): Record<string, SavedPlace> {
  try {
    return JSON.parse(localStorage.getItem(JOINED_KEY) || '{}') as Record<string, SavedPlace>;
  } catch {
    return {};
  }
}
export function savePlace(key: string, place: SavedPlace) {
  try {
    localStorage.setItem(JOINED_KEY, JSON.stringify({ ...savedPlaces(), [key]: place }));
    window.dispatchEvent(new Event('clp-waitlists'));
  } catch {
    // Private mode: the card just doesn't remember it.
  }
}
export function forgetPlace(key: string) {
  try {
    const all = savedPlaces();
    delete all[key];
    localStorage.setItem(JOINED_KEY, JSON.stringify(all));
    window.dispatchEvent(new Event('clp-waitlists'));
  } catch {
    // Nothing saved.
  }
}
