'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  LuAccessibility,
  LuBriefcase,
  LuCalendar,
  LuChartNoAxesColumn,
  LuCalendarClock,
  LuClock,
  LuDollarSign,
  LuHandshake,
  LuHeartPulse,
  LuBadgeCheck,
  LuMapPin,
  LuPlane,
  LuSearch,
  LuSparkles,
  LuUsers,
  LuVolleyball,
} from 'react-icons/lu';
import FilterChip from '@/components/ui/FilterChip';
import { AppliedPill } from '@/components/ui/FilterPopover';
import Pager from '@/components/ui/Pager';
import PriceChip, { priceBuckets, type PriceBucket } from '@/components/ui/PriceChip';
import MobileFilters, { type SheetDraft } from '@/components/ui/MobileFilters';
import SortSelect, { SORTS, type Sort } from '@/components/ui/SortSelect';
import ViewToggle from '@/components/ui/ViewToggle';
import tagLabels from '@/content/data/listingTags.json';
import { FIRST_LOAD_TIMEOUT_MS, SERVICE_FILTER, SPORT_FILTER, unitLabel, START_TIME_FILTER, startTimeFilterFor, addedOptions, listingTypeOf, countListings, hasValue, listingsEnabled, listingsPage, queryListings, searchPlaceholder, type AddedItem, type AddedOption, type ListingSetup, type ListingsOptions, type ListingsResult } from '@/content/listings';
import { mainNav } from '@/content/site';
import type { DirectoryFilter, DirectoryItem, DirectoryLayout, Provider } from '@/content/types';
import BioModal from './BioModal';
import BookingModal from './BookingModal';
import ClaimModal from './ClaimModal';
import RequestModal from './RequestModal';
import DirectoryRow, { type RowFacts } from './DirectoryRow';
import DirectorySearch, { NO_SEARCH, fold, useSharedSearch, type Place, type Search } from './DirectorySearch';
import ListingCard from './ListingCard';
import SponsoredStrip from './SponsoredStrip';
import { useWaitlists } from './useWaitlists';
import WaitlistModal from './WaitlistModal';
import PartnerSpotlight from './PartnerSpotlight';
import TeamCard from './TeamCard';
import styles from './TeamDirectory.module.css';
import grid from './ListingCardGrid.module.css';
import { SavedButton, SavedEmpty, SavedFailed, SavedHeading } from '@/components/saved/SavedBar';
import SavedScope from '@/components/saved/SavedScope';
import { useDirectorySaved, type SavedDirectory } from '@/components/saved/useDirectorySaved';
import { useSavedCount } from '@/components/saved/useSavedCount';

type Props = {
  layout: DirectoryLayout;
  filters: DirectoryFilter[];
  items: DirectoryItem[];
  /** The plugin's "Load More" setting, from the page data; the pager's page sizes (PAGE_SIZES) replace it. */
  paging?: { first: number; more: number };
  /** The directory widget; served by the listings API, its cards and filtering come from there (see below). */
  widgetId?: number;
  /**
   * An Experiences or Resources listing page (the new design): its cards, a results line, the partner spotlight after
   * the first SPOTLIGHT_AFTER cards and an empty state. The filters, search, sort and pages work the same.
   */
  listing?: ListingSetup;
};

/** On a listing page, the partner spotlight comes after this many cards. */
const SPOTLIGHT_AFTER = 8;

/**
 * The listing pages' provider filter ("All Providers" until one is ticked): the listings' providers, as the cards'
 * labels name them. Like the other filters, any ticked one matches.
 */
const PROVIDER_OPTIONS: { value: Provider; label: string; providers: Provider[] }[] = [
  { value: 'clp', label: 'Compete Like Pros', providers: ['clp'] },
  { value: 'partner', label: 'CLP Partners', providers: ['partner'] },
  { value: 'sponsored', label: 'Sponsored', providers: ['sponsored'] },
  { value: 'community', label: 'Community', providers: ['community'] },
];
/** What requests send for the ticked providers (undefined: every provider). */
const providersOf = (chosen: string[]): Provider[] | undefined => {
  const providers = PROVIDER_OPTIONS.filter((o) => chosen.includes(o.value)).flatMap((o) => o.providers);
  return providers.length ? providers : undefined;
};
/** The Provider filter's index among the open-filter states (the page's own filters are 0, 1, …). */
const PROVIDER_FILTER = -1;

/** How many sponsored listings the strip above a listing page's results shows. */
const SPONSORED_STRIP = 2;



/** A card's tags as the API's location search reads them (see clp-api placeTextOf): "new-york" -> "newyork", "new york". */
const placeText = (tags: string[]) => ` ${tags.flatMap((t) => [t.replace(/[^a-z0-9]/g, ''), t.replace(/-+/g, ' ')]).join(' ')} `;

/** Whether a card matches the search, as the listings API matches it (case and accents ignored). */
function found(item: DirectoryItem, { q, loc }: Search) {
  const words = fold(q).split(' ').filter(Boolean);
  if (words.length) {
    const text = fold([item.title, item.subtitle, item.excerpt].filter(Boolean).join(' '));
    if (!words.every((w) => text.includes(w))) return false;
  }
  const place = fold(loc)
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (place) {
    const tags = placeText(item.tags);
    if (!tags.includes(` ${place}`) && !tags.includes(` ${place.replace(/ /g, '')}`)) return false;
  }
  return true;
}

/** Cards matching every filter (within one filter any ticked value will do; an empty filter matches all) and the search. */
const matching = (items: DirectoryItem[], chosen: string[][], search: Search = NO_SEARCH) =>
  items.filter((item) => chosen.every((values) => values.length === 0 || values.some((v) => hasValue(item, v))) && found(item, search));

/** The Resources menu's sports ("For Basketball" -> "Basketball"): the ones a Resources page's Sport filter offers. */
const RESOURCE_SPORTS = new Set((mainNav.find((n) => n.href === '/resources/')?.children ?? []).map((c) => c.label.replace(/^For /, '')));

/** Filters shown with all their options whether or not listings use them yet (the others hide without results). */
const ALWAYS_SHOWN = ['alldates', START_TIME_FILTER.key, 'availability'];

/** Filters whose options are places: the search bar's "Location" suggests them. */
const LOCATION_KEYS = ['language', 'city', 'destinations'];
/** Place filters with no pill of their own (the Location field is theirs); Destination keeps its pill too. */
const NO_PILL_KEYS = ['language', 'city'];

/**
 * Chip names and icons by filter key (the plugin's own labels are inconsistent: "ALL AGE", "cost", "Date"…), with
 * the panel caption and the plural used for several values ("2 cities"), as on tenpo.com.
 */
type Chip = { name: string; icon: ReactNode; heading?: string; plural?: string };
const CHIPS: Record<string, Chip> = {
  'extra-one': { name: 'Sport', icon: <LuVolleyball />, plural: 'sports' },
  alldates: { name: 'Date', icon: <LuCalendar />, plural: 'months' },
  starttime: { name: 'Available Time', icon: <LuClock />, plural: 'times' },
  age: { name: 'Age', icon: <LuUsers />, heading: 'Age Group', plural: 'groups' },
  'age-group': { name: 'Age', icon: <LuUsers />, heading: 'Age Group', plural: 'groups' },
  'extra-five': { name: 'Price', icon: <LuDollarSign /> },
  'all-cost': { name: 'Price', icon: <LuDollarSign /> },
  language: { name: 'City', icon: <LuMapPin />, plural: 'cities' },
  city: { name: 'City', icon: <LuMapPin />, plural: 'cities' },
  destinations: { name: 'Destination', icon: <LuPlane />, plural: 'destinations' },
  specialty: { name: 'Skill Level', icon: <LuChartNoAxesColumn />, plural: 'levels' },
  'extra-two': { name: 'Accessibility', icon: <LuAccessibility />, plural: 'selected' },
  'extra-three': { name: 'Partner', icon: <LuHandshake />, plural: 'partners' },
  'extra-four': { name: 'Resource Type', icon: <LuHeartPulse />, plural: 'types' },
  // The Resources directories' level filter (its options: Academies/Clubs, High School, Pro Athletes/Teams…).
  experiences: { name: 'Skill Level', icon: <LuChartNoAxesColumn />, plural: 'levels' },
  availability: { name: 'Availability', icon: <LuCalendarClock />, plural: 'options' },
  service: { name: 'Service', icon: <LuBriefcase />, plural: 'services' },
};

/**
 * Resources categories whose level filter (Academies/Clubs, High School, Pro Athletes/Teams…) is the providers' coaching
 * experience: Dieting & Nutrition, Mental Health & Resilience, Injury Prevention & Recovery and Strength & Conditioning.
 */
const COACHING_EXPERIENCE_WIDGETS = [40, 39, 16, 33];
/** Groups & Private Lessons: its "Skill Level" filter (Licensed Coach, Former/Current Pro…) is the coach's experience. */
const GROUPS_PRIVATE_WIDGET = 6;

const chipFor = (filter: DirectoryFilter, widgetId?: number): Chip => {
  if (filter.key === START_TIME_FILTER.key) return { ...CHIPS.starttime, name: filter.label };
  if (filter.key === 'experiences' && widgetId != null && COACHING_EXPERIENCE_WIDGETS.includes(widgetId)) {
    return { ...CHIPS.experiences, name: 'Coaching Experience' };
  }
  if (filter.key === 'specialty' && widgetId === GROUPS_PRIVATE_WIDGET) return { ...CHIPS.specialty, name: 'Coaching Experience', plural: 'selected' };
  if (filter.key && CHIPS[filter.key]) return CHIPS[filter.key];
  if (filter.key?.startsWith('experience')) return { name: 'Experience Type', icon: <LuSparkles />, plural: 'experience types' };
  const name = filter.label.replace(/^all\s+/i, '').toLowerCase();
  return { name: name.replace(/\b\w/g, (c) => c.toUpperCase()), icon: <LuSparkles /> };
};

/** "Boston", "Boston +2": the first of a card's labels, with how many more it has. */
const firstOf = (labels: string[]) =>
  labels.length === 0 ? undefined : labels.length === 1 ? labels[0] : `${labels[0]} +${labels.length - 1}`;
const dollars = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

/** A list row's details from the card's tags: its city, ages, months and price range (as the filters label them). */
function rowFacts(item: DirectoryItem, filters: DirectoryFilter[], prices: Map<string, PriceBucket>): RowFacts {
  const labelsOf = (test: (key: string) => boolean) =>
    filters
      .filter((f) => f.key && test(f.key))
      .flatMap((f) => f.options.filter((o) => o.value && item.tags.includes(o.value)).map((o) => o.label));
  const months = MONTHS.map((m, i) => (item.tags.includes(m) ? MONTH_SHORT[i] : '')).filter(Boolean);
  const buckets = item.tags.flatMap((t) => (prices.has(t) ? [prices.get(t)!] : []));
  let price: string | undefined;
  if (item.priceMin != null) {
    // The listing's own price: "Free", "$25", "$25 – $50".
    const max = item.priceMax ?? item.priceMin;
    price = max === 0 ? 'Free' : item.priceMin === max ? dollars(max) : `${dollars(item.priceMin)} – ${dollars(max)}`;
  } else if (buckets.length) {
    const min = Math.min(...buckets.map((b) => b.min));
    const max = Math.max(...buckets.map((b) => b.max));
    price =
      max === 0 ? 'Free' : !Number.isFinite(max) ? `${dollars(min)}+` : min === max ? dollars(min) : `${dollars(min)} – ${dollars(max)}`;
  }
  return {
    // What the price is for ("$20 / athlete"), unless it's free.
    unit: price && price !== 'Free' && item.priceUnit ? unitLabel(item.priceUnit) : undefined,
    city: firstOf([...new Set(labelsOf((k) => LOCATION_KEYS.includes(k)))]),
    ages: firstOf(labelsOf((k) => k === 'age' || k === 'age-group')),
    // The Accessibility filter's labels (Open Access, Members Only…), shown on the facilities' cards.
    access: labelsOf((k) => k === 'extra-two'),
    // A dated listing shows its dates ("Oct 30 – Nov 2", with its times: "Oct 30, 9:30 AM – 11 AM"), others their months.
    months: item.startDate
      ? [dayRange(item.startDate, item.endDate ?? item.startDate), timeRange(item.startTime, item.endTime)].filter(Boolean).join(', ')
      : months.length > 3
        ? `${months.slice(0, 3).join(', ')} +${months.length - 3}`
        : months.join(', ') || undefined,
    price,
  };
}

const AGE_LABELS = tagLabels.ages as Record<string, string>;
const CITY_LABELS = tagLabels.cities as Record<string, string>;

/**
 * A card's details outside a directory (the sport and service pages' sections): its city and ages from its tags (the
 * listings' own labels), its dates and its price, as the directory's cards show them.
 */
export function listingFacts(item: DirectoryItem): RowFacts {
  const facts = rowFacts(item, [], new Map());
  return {
    ...facts,
    city: firstOf([...new Set(item.tags.map((t) => CITY_LABELS[t]).filter(Boolean))]),
    ages: firstOf(item.tags.map((t) => AGE_LABELS[t]).filter(Boolean)),
  };
}

/** "Oct 30", or "Oct 30 – Nov 2" for several days. */
const dayRange = (start: string, end: string) => {
  const short = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return end === start ? short(start) : `${short(start)} – ${short(end)}`;
};

/** "9:30 AM", "9:30 AM – 11 AM", or undefined (no start time). */
const timeRange = (start?: string, end?: string) => {
  if (!start) return undefined;
  const clock = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
  };
  return end ? `${clock(start)} – ${clock(end)}` : clock(start);
};

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/**
 * The cards in the chosen order. "Recommended" keeps the directory's own; by price, a card counts at its cheapest
 * price option (dearest first: its dearest one); "Soonest" goes by its next month from now. Cards without a price
 * (or month) come last, in their own order.
 */
function sortItems(items: DirectoryItem[], sort: Sort, prices: Map<string, PriceBucket>) {
  if (sort === 'featured') return items;
  const now = new Date().getMonth();
  const key = (item: DirectoryItem): number | null => {
    if (sort === 'soonest') {
      const months = item.tags.map((t) => MONTHS.indexOf(t)).filter((m) => m >= 0);
      return months.length ? Math.min(...months.map((m) => (m - now + 12) % 12)) : null;
    }
    const mins = item.tags.flatMap((t) => (prices.has(t) ? [prices.get(t)!.min] : []));
    if (!mins.length) return null;
    return sort === 'price-asc' ? Math.min(...mins) : -Math.max(...mins);
  };
  const keyed = items.map((item, i) => ({ item, i, k: key(item) }));
  keyed.sort((a, b) => (a.k == null ? 1 : 0) - (b.k == null ? 1 : 0) || (a.k ?? 0) - (b.k ?? 0) || a.i - b.i);
  return keyed.map((x) => x.item);
}

const VIEW_KEY = 'clp-directory-view';

/** Cards per page (rows of four): the default, and the "Per page" choices. */
const PAGE_SIZE = 12;
const PAGE_SIZES = [12, 24, 48];

/** The API's order for a sort ("Recommended" is its default, newest first). */
const apiSort = (sort: Sort) => (sort === 'featured' ? undefined : sort);

/** What the shown results were loaded with (view.resultKey): filters, search, sort and page size. */
type ResultKey = Search & { g: string[][]; sort: Sort; size: number; p?: Provider[]; ids?: string[] };

/** A listing page's Saved view heading and pill: "Saved Experiences". */
const SAVED_NOUN: Record<ListingSetup['section'], string> = { experiences: 'Experiences', resources: 'Resources', services: 'Services', facilities: 'Facilities' };

/** API mode: the listing service filters and counts in DynamoDB. Local mode: the built-in cards, filtered here. */
type Mode = 'loading' | 'api' | 'local';
type View = {
  mode: Mode;
  result: ListingsResult | null;
  resultKey: string;
  pending: boolean;
  error: boolean;
  /** A page being fetched (the pager waits). */
  more: boolean;
  /** API pages fetched so far for resultKey (page 0 is result.items), and the cursor that fetches each page. */
  pages: AddedItem[][];
  cursors: (string | null)[];
};

/**
 * Filterable directory of partners (the team plugin's "filter" display): pill filters with checkbox panels above
 * a four-column card grid; a card shows only when it matches every filter. Cards open the full-screen bio.
 * Filters start on their `preset` option (the sport of the page); `hidden` ones apply without being shown. On Resources
 * directories the Sport chip is a filter of the page whose default (nothing picked) is the route's sport.
 *
 * Widgets served by the listings API load their cards from it (a skeleton shows meanwhile); a filter is sent to the
 * API only when its "Show results" is pressed, and the answer brings the first page of results, their total and the
 * option counts. The pager (Previous / page numbers / Next, and the page size) fetches other pages with the API's
 * cursors; every page fetched is kept, so going back is instant.
 * When the API has no listings for the page, fails or is slow, the page falls back to its built-in cards, filtered
 * (and paged) in the browser.
 */
export default function TeamDirectory({ layout, filters: pageFilters, items: builtIn, widgetId, listing }: Props) {
  // Options added in the admin (e.g. a new Service) join their filter after the page's own options; filters themselves
  // (and so the API's filter groups) stay as the page has them.
  const [added, setAdded] = useState<AddedOption[]>([]);
  useEffect(() => {
    if (!listingsEnabled(widgetId)) return;
    let active = true;
    addedOptions(widgetId).then(
      (options) => active && setAdded(options),
      () => {},
    );
    return () => {
      active = false;
    };
  }, [widgetId]);
  // A directory with a Date filter also has the Available time filter (last, so the page's own filters keep their places in
  // the API's filter groups).
  const filters = useMemo(
    () => [
      ...pageFilters.map((f) => {
        const extra = added.filter((o) => o.key === f.key && !f.options.some((own) => own.value === o.value)).map(({ value, label }) => ({ value, label }));
        return extra.length ? { ...f, options: [...f.options, ...extra] } : f;
      }),
      ...(pageFilters.some((f) => f.key === 'alldates') ? [startTimeFilterFor(widgetId)] : []),
    ],
    [pageFilters, added, widgetId],
  );
  const enabled = listingsEnabled(widgetId);
  const presets = filters.map((f) => (f.preset ? [f.preset] : []));
  // The empty-valued option is the plugin's "All …" choice; as on tenpo.com, the panel's "Clear" does that instead.
  // The Sport chip of a Resources directory: a filter of the page (see sportPicked below), its preset the route's sport.
  const routeSport = (f: DirectoryFilter) => widgetId != null && listingTypeOf(widgetId) === 'resources' && f.key === SPORT_FILTER && Boolean(f.preset);
  const menus = filters
    .map((filter, i) => ({
      filter,
      i,
      options: filter.options.filter((o) => o.value),
      buckets: priceBuckets(filter.options.filter((o) => o.value)),
    }))
    .filter(({ filter, options }) => !filter.hidden && options.length > 0);
  // Every price option (of any price filter) as a dollar range, for the price sorts.
  const prices = useMemo(
    () => new Map(filters.flatMap((f) => priceBuckets(f.options.filter((o) => o.value)) ?? []).map((b) => [b.value, b] as const)),
    [filters],
  );
  // API data covers the page's own preset (its sport) only, so there that menu stays on it: applied, not shown. A Sport
  // chip that switches pages has the API's counts of every sport (each the listings of that sport's page).
  const facetGroups = menus.filter(({ filter }) => !filter.preset || routeSport(filter)).map(({ i }) => i);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [sort, setSort] = useState<Sort>('featured');
  // Listing pages' provider select. The ref is what every request sends (set before a change reloads the results).
  const [provider, setProvider] = useState<string[]>([]);
  const providersNow = useRef<Provider[] | undefined>(undefined);
  // Saved (listing pages with API results): this device's saved listings of the page, by the same request (&ids=),
  // sent instead of the provider choice while it is open.
  const saved = useDirectorySaved();
  const withProviders = <T extends object>(options: T) => ({ ...options, providers: saved.ids() ? undefined : providersNow.current, ids: saved.ids() });

  const [chosen, setChosen] = useState<string[][]>(presets);
  // The applied search (searched by the API in API mode, else here over the built-in cards). On a directory page the
  // bar sits under the page heading and shares it (see DirectorySearchProvider); elsewhere the directory has its own.
  const shared = useSharedSearch();
  const [ownSearch, setOwnSearch] = useState<Search>(NO_SEARCH);
  const search = shared?.search ?? ownSearch;
  const setSearch = shared?.setSearch ?? setOwnSearch;
  // Read by the first load, which may finish after a search was made.
  const searchNow = useRef(search);
  useEffect(() => {
    searchNow.current = search;
  });
  const filterKey = JSON.stringify({ g: chosen, ...search, provider });
  const [view, setView] = useState<View>(() => {
    const base = {
      resultKey: JSON.stringify({ g: presets, ...NO_SEARCH, sort: 'featured', size: PAGE_SIZE } satisfies ResultKey),
      pending: false,
      error: false,
      more: false,
      pages: [],
      cursors: [],
    };
    // API widgets always load fresh from the API (nothing is cached).
    return { ...base, mode: enabled ? 'loading' : 'local', result: null };
  });
  const { mode, result } = view;
  // The page shown: every change of filters, search, sort or page size starts again from the first one.
  const shownKey = mode === 'api' ? view.resultKey : `${filterKey}|${sort}|${pageSize}`;
  const [page, setPage] = useState({ key: '', index: 0 });
  const pageIndex = page.key === shownKey ? page.index : 0;

  // First load (filters on their presets): API listings for this page, or the built-in cards when it has none.
  const initial = useRef({ presets, facetGroups, firstPage: PAGE_SIZE });
  useEffect(() => {
    if (view.mode !== 'loading' || widgetId == null) return;
    let active = true;
    const { presets: groups, facetGroups: facets, firstPage: limit } = initial.current;
    // A slow (cold) API gets time and a second try: only a failed retry (or no listings at all) shows the built-in
    // cards, never a timeout on a page that has listings.
    const first = { timeoutMs: FIRST_LOAD_TIMEOUT_MS };
    const load = (options: ListingsOptions = {}) =>
      queryListings(widgetId, groups, facets, limit, { ...options, ...first }).catch(() =>
        queryListings(widgetId, groups, facets, limit, { ...options, ...first }),
      );
    load()
      .then(async (r) => {
        // Searched while the page was loading: the API's listings for that search instead.
        const searched = searchNow.current;
        if (r.total === 0 || (!searched.q && !searched.loc)) return { r, searched: NO_SEARCH };
        return { r: await load(searched), searched };
      })
      .then(
        ({ r, searched }) =>
          active &&
          setView((v) => ({
            ...v,
            mode: r.total > 0 || searched !== NO_SEARCH ? 'api' : 'local',
            result: r.total > 0 || searched !== NO_SEARCH ? r : null,
            resultKey: JSON.stringify({ g: groups, ...searched, sort: 'featured', size: limit } satisfies ResultKey),
            pages: [r.items],
            cursors: [null, r.nextCursor],
          })),
        () => active && setView((v) => ({ ...v, mode: 'local', result: null })),
      );
    return () => {
      active = false;
    };
  }, [view.mode, widgetId]);

  // Listing pages: the newest sponsored listings of the page (its sport), for the strip above the results.
  const listingPage = Boolean(listing);
  // The two-card sponsored strip is on Experiences and Facilities (Resources show their sponsored listings' labels
  // only).
  const stripPage = listing?.section === 'experiences' || listing?.section === 'facilities';
  // Who runs a listing: a facility's "host", any other listing's "provider" (the filter's wording only).
  const providerWord =
    listing?.section === 'facilities' ? { many: 'hosts', all: 'All Hosts', heading: 'Host Type' } : { many: 'providers', all: 'All Providers', heading: 'Provider Type' };
  const [sponsored, setSponsored] = useState<AddedItem[]>([]);
  const loaded = view.mode !== 'loading';
  useEffect(() => {
    // After the page's own listings (not competing with their first load).
    if (!stripPage || !enabled || widgetId == null || !loaded) return;
    let live = true;
    queryListings(widgetId, initial.current.presets, [], SPONSORED_STRIP, { providers: ['sponsored'], timeoutMs: FIRST_LOAD_TIMEOUT_MS }).then(
      // Only listings the API marks sponsored (an API without providers sends every listing).
      (r) => live && setSponsored(r.items.filter((item) => item.provider === 'sponsored')),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [stripPage, enabled, widgetId, loaded]);

  // The Provider filter's counts (listing pages, API results): each provider's listings with the other filters and the
  // search as applied.
  const countsKey = mode === 'api' && listingPage ? JSON.stringify((({ g, q, loc }: ResultKey) => ({ g, q, loc }))(JSON.parse(view.resultKey))) : '';
  const [providerCountsOf, setProviderCountsOf] = useState<{ key: string; counts: Record<string, number> } | null>(null);
  useEffect(() => {
    if (!countsKey || widgetId == null) return;
    let live = true;
    const { g, q, loc } = JSON.parse(countsKey) as ResultKey;
    Promise.all(PROVIDER_OPTIONS.map((o) => countListings(widgetId, g, { q, loc, providers: o.providers }))).then(
      (n) => live && setProviderCountsOf({ key: countsKey, counts: Object.fromEntries(PROVIDER_OPTIONS.map((o, i) => [o.value, n[i]])) }),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [countsKey, widgetId]);
  // While new counts load the last ones stay (no flicker). The built-in cards have no provider: every count is 0.
  const providerCounts: Record<string, number> | undefined =
    mode === 'local' ? Object.fromEntries(PROVIDER_OPTIONS.map((o) => [o.value, 0])) : providerCountsOf?.counts;

  // Image fallbacks: an API card imported from a built-in card (sourceId) uses its image when it has none of its own.
  const byId = useMemo(() => new Map(builtIn.map((b) => [b.id, b])), [builtIn]);
  const apiItems = useMemo(
    () =>
      (view.pages[pageIndex] ?? []).map((a) => {
        const local = a.sourceId ? byId.get(a.sourceId) : undefined;
        return local
          ? {
              ...a,
              image: a.image || local.image,
              bioImages: a.bioImages ?? local.bioImages,
              fallbackImage: local.image,
            }
          : a;
      }),
    [view.pages, pageIndex, byId],
  );
  // Built-in cards have no provider: a provider choice keeps none of them.
  const filtered: DirectoryItem[] = useMemo(
    () => (mode === 'api' ? apiItems : mode === 'local' && provider.length === 0 ? matching(builtIn, chosen, search) : []),
    [mode, apiItems, builtIn, chosen, search, provider],
  );

  // Grid (the plugin's cards) or list (tenpo.com's rows); the choice is remembered in this browser.
  const [display, setDisplay] = useState<'grid' | 'list'>('grid');
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after hydration (the export has no storage)
      if (localStorage.getItem(VIEW_KEY) === 'list') setDisplay('list');
    } catch {}
  }, []);
  const chooseView = (v: 'grid' | 'list') => {
    setDisplay(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
  };
  // The API sorts its listings (across every page); the built-in cards are sorted here.
  const sorted = useMemo(() => (mode === 'api' ? filtered : sortItems(filtered, sort, prices)), [mode, filtered, sort, prices]);
  // The cards of the page shown: the API page as fetched, or a slice of the built-in cards.
  const pageItems = mode === 'api' ? sorted : sorted.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
  const totalFound = mode === 'api' ? (result?.total ?? 0) : filtered.length;
  const pageCount = Math.max(1, Math.ceil(totalFound / pageSize));
  // Cards new to the results fade/scale in; those already shown before this change don't replay it when they only
  // move (a new order). `before` is the set of cards the previous results showed.
  const shownIds = pageItems.map((item) => item.id).join('|');
  const [cardsShown, setCardsShown] = useState({ now: '', before: new Set<string>() });
  if (cardsShown.now !== shownIds) setCardsShown({ now: shownIds, before: new Set(cardsShown.now.split('|')) });
  const isNew = (id: string) => !cardsShown.before.has(id);
  const [open, setOpen] = useState<DirectoryItem | null>(null);
  // The listing being booked ("Book Now" on a listing page).
  const [booking, setBooking] = useState<DirectoryItem | null>(null);
  // The community listing being claimed ("Claim this listing").
  const [claiming, setClaiming] = useState<DirectoryItem | null>(null);
  // A request being sent: a service's "Start a New Project" or a government facility's "Permit Now".
  const [requesting, setRequesting] = useState<{ kind: 'project' | 'permit'; item: DirectoryItem } | null>(null);
  // A sold-out listing's waitlist being joined (from its card, or a full day in the booking popup).
  const [waiting, setWaiting] = useState<{ item: DirectoryItem; date?: string } | null>(null);
  const { soldOut, places: waitPlaces } = useWaitlists(pageItems, () => widgetId ?? undefined);
  const [openFilter, setOpenFilter] = useState<number | null>(null);
  // As on the original, "No Results Found" appears only when a filter change empties a grid that had cards
  // (a page whose preset already matches nothing stays blank), and goes away once cards match again.
  const [emptyShown, setEmptyShown] = useState(false);
  const showCount = (count: number) => setEmptyShown((prev) => (count > 0 ? false : filtered.length > 0 ? true : prev));

  // Only the answer to the latest filter change is shown.
  const latest = useRef(0);
  const apply = (next: string[][], nextSearch = search, nextSort = sort, nextSize = pageSize) => {
    setChosen(next);
    if (mode !== 'api' || widgetId == null) {
      showCount(matching(builtIn, next, nextSearch).length);
      return;
    }
    const request = ++latest.current;
    setView((v) => ({ ...v, pending: true, error: false }));
    queryListings(widgetId, next, facetGroups, nextSize, withProviders({ ...nextSearch, sort: apiSort(nextSort) })).then(
      (r) => {
        if (request !== latest.current) return;
        showCount(r.total);
        setView((v) => ({
          ...v,
          result: r,
          resultKey: JSON.stringify({ g: next, ...nextSearch, sort: nextSort, size: nextSize, p: saved.ids() ? undefined : providersNow.current, ids: saved.ids() } satisfies ResultKey),
          pending: false,
          more: false,
          pages: [r.items],
          cursors: [null, r.nextCursor],
        }));
      },
      () => request === latest.current && setView((v) => ({ ...v, pending: false, error: true })),
    );
  };
  // Resources' Sport. Which sports have listings in the API for this category (whatever the filters; loaded once): such
  // a sport shows those, any other its built-in cards (every sport's are on the page). Counts follow the same rule.
  const sportIndex = filters.findIndex(routeSport);
  const [apiSports, setApiSports] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    if (sportIndex < 0 || !enabled || widgetId == null) return;
    let live = true;
    queryListings(widgetId, [], [sportIndex], 1).then(
      (r) => live && setApiSports(r.facets[sportIndex]?.counts ?? {}),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [sportIndex, enabled, widgetId]);
  // The API's count of each sport with the other filters and the search (a page showing built-in cards asks for them;
  // one showing API listings has them in its facets).
  const sportsKey = JSON.stringify({ g: chosen.map((v, j) => (j === sportIndex ? [] : v)), q: search.q, loc: search.loc, provider });
  const [apiSportsNow, setApiSportsNow] = useState<{ key: string; counts: Record<string, number> } | null>(null);
  useEffect(() => {
    if (sportIndex < 0 || !enabled || widgetId == null || mode !== 'local') return;
    let live = true;
    const { g, q, loc } = JSON.parse(sportsKey) as { g: string[][]; q: string; loc: string };
    queryListings(widgetId, g, [sportIndex], 1, withProviders({ q, loc })).then(
      (r) => live && setApiSportsNow({ key: sportsKey, counts: r.facets[sportIndex]?.counts ?? {} }),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [sportIndex, enabled, widgetId, mode, sportsKey]);
  const inApi = (sport: string) => (apiSports?.[sport] ?? 0) > 0;
  /** What a sport would show (its API listings, or its built-in cards), with the other filters and the search. */
  const sportCount = (sport: string): number | undefined => {
    if (inApi(sport)) {
      const counts = mode === 'api' ? result?.facets[sportIndex]?.counts : apiSportsNow?.key === sportsKey ? apiSportsNow.counts : undefined;
      return counts ? (counts[sport] ?? 0) : undefined;
    }
    if (enabled && !apiSports) return undefined;
    return matching(builtIn, withFilter(sportIndex, [sport]), search).length;
  };

  /**
   * Resources' Sport (picked or cleared): that sport's listings as on a first load: the API's when the category has some
   * of that sport (with the other filters and the search applied), else that sport's built-in cards (every sport's are
   * on the page).
   */
  const applySport = (next: string[][], nextSearch = search, nextSort = sort) => {
    setChosen(next);
    if (widgetId == null || !enabled) {
      showCount(matching(builtIn, next, nextSearch).length);
      return;
    }
    const si = filters.findIndex(routeSport);
    const request = ++latest.current;
    setView((v) => ({ ...v, pending: true, error: false }));
    (apiSports ? Promise.resolve(next[si].some(inApi) ? 1 : 0) : countListings(widgetId, next.map((v, j) => (j === si ? v : []))))
      .then(async (available) => {
        if (available === 0) return null;
        return queryListings(widgetId, next, facetGroups, pageSize, withProviders({ ...nextSearch, sort: apiSort(nextSort) }));
      })
      .then(
        (r) => {
          if (request !== latest.current) return;
          showCount(r ? r.total : matching(builtIn, next, nextSearch).length);
          setView((v) => ({
            ...v,
            mode: r ? 'api' : 'local',
            result: r,
            resultKey: JSON.stringify({ g: next, ...nextSearch, sort: nextSort, size: pageSize, p: providersNow.current } satisfies ResultKey),
            pending: false,
            more: false,
            pages: r ? [r.items] : [],
            cursors: r ? [null, r.nextCursor] : [],
          }));
        },
        () => request === latest.current && setView((v) => ({ ...v, pending: false, error: true })),
      );
  };
  /** The provider of a sheet draft (phones; listing pages): its Provider section's choice, none for all. */
  const sheetProvider = (draft: SheetDraft): string[] => draft.provider ?? provider;
  /** The filter groups of a sheet draft (phones): its sections' values; none for Resources' Sport is the route's. */
  const sheetGroups = (draft: SheetDraft) =>
    chosen.map((v, j) => {
      const d = draft[String(j)];
      if (d === undefined) return v;
      return routeSport(filters[j]) && d.length === 0 ? [filters[j].preset!] : d;
    });
  // Page changes bring the top of the directory (its filter bar) back into view.
  const topRef = useRef<HTMLDivElement>(null);
  const toTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const savedDirectory = (): SavedDirectory => ({ chosen, search, setSearch, apply: (g, s) => apply(g, s), presets, toTop });
  const showSaved = (on: boolean) => saved.show(on, savedDirectory());
  useEffect(() => saved.follow(() => apply(chosen, search)));
  const savable = mode === 'api' && Boolean(listing);
  const savedCount = useSavedCount('listings', savable ? JSON.stringify([widgetId, presets]) : null, (ids) => countListings(widgetId!, presets, { ids }));
  // The cards on screen are the other list's (Saved opened or closed, its request not answered yet or failed).
  const savedCrossed = Boolean((JSON.parse(view.resultKey) as ResultKey).ids) !== saved.savedOnly;
  // Saved's request failed: Try Again in place of the cards (the filter bar with its own message is hidden there).
  const savedFailed = view.error && !view.pending && (savedCrossed || saved.savedOnly);
  /**
   * Page `target` (0-based): built-in cards are sliced here; an API page is fetched with its cursor, after the pages
   * before it that aren't fetched yet (cursors only lead to the next page). Fetched pages are kept for going back.
   */
  const goTo = async (target: number) => {
    if (target === pageIndex || target < 0 || target >= pageCount || view.more || view.pending) return;
    if (mode !== 'api' || widgetId == null || view.pages[target]) {
      setPage({ key: shownKey, index: target });
      toTop();
      return;
    }
    const request = latest.current;
    const key = view.resultKey;
    const { g: groups, q, loc, sort: shownSort, size, p: providers, ids } = JSON.parse(key) as ResultKey;
    const pages = [...view.pages];
    const cursors = [...view.cursors];
    setView((v) => ({ ...v, more: true, error: false }));
    try {
      for (let i = pages.length; i <= target; i++) {
        const cursor = cursors[i];
        if (!cursor) break;
        const next = await listingsPage(widgetId, groups, cursor, size, { q, loc, sort: apiSort(shownSort), providers, ids });
        pages[i] = next.items;
        cursors[i + 1] = next.nextCursor;
      }
    } catch {
      if (request === latest.current) setView((v) => ({ ...v, more: false, error: true }));
      return;
    }
    // A filter change meanwhile: those pages are of results no longer shown.
    if (request !== latest.current) return;
    setView((v) => (v.resultKey === key ? { ...v, more: false, pages, cursors } : v));
    setPage({ key, index: Math.min(target, pages.length - 1) });
    toTop();
  };
  /** A page size: the API's first page of that size; the built-in cards from their first page. */
  const choosePageSize = (size: number) => {
    setPageSize(size);
    if (mode === 'api') apply(chosen, search, sort, size);
  };
  const withFilter = (i: number, values: string[]) => chosen.map((v, j) => (j === i ? values : v));
  /** A sort: the API's listings again from the first page in that order; the built-in cards are sorted here. */
  const chooseSort = (next: Sort) => {
    setSort(next);
    if (mode === 'api') apply(chosen, search, next);
  };
  /** A provider choice (listing pages): the API's listings again from the first page, with the filters as they are. */
  const chooseProvider = (choice: string[], next = chosen, nextSearch = search, nextSort = sort) => {
    setProvider(choice);
    providersNow.current = providersOf(choice);
    apply(next, nextSearch, nextSort);
  };
  /** A search from the bar (searched by the API with the filters as they are). */
  const runSearch = (next: Search) => {
    setSearch(next);
    // From the Saved view: back to every listing, with the filters it set aside.
    apply(saved.close() ?? chosen, next);
  };
  // The bar under the page heading searches through this directory.
  const runLatest = useRef(runSearch);
  useEffect(() => {
    runLatest.current = runSearch;
  });
  const register = shared?.register;
  useEffect(() => register?.((next) => runLatest.current(next)), [register]);
  // Preset menus (the sport) show only on the built-in cards; with API data (or while loading) they stay locked.
  const locked = (f: DirectoryFilter) => Boolean(f.hidden || (mode !== 'local' && f.preset && !routeSport(f)));
  // Cities are searched from the bar's "Location", so they get no pill (Destination has both).
  const shown = menus.filter(({ filter }) => !locked(filter) && !NO_PILL_KEYS.includes(filter.key ?? ''));
  // Resources: until a sport is picked in the Sport chip the results are the route's sport (its preset, applied) and the
  // chip shows none; a picked sport filters this page like any filter, and clearing it goes back to the route's sport.
  const [sportPicked, setSportPicked] = useState(false);
  const kept = (f: DirectoryFilter) => locked(f) || routeSport(f);
  const anyChosen =
    shown.some(({ filter, i }) => !kept(filter) && chosen[i].length > 0) || sportPicked || Boolean(search.q || search.loc) || provider.length > 0;
  const loading = mode === 'loading';

  /**
   * A chip's counts, each assuming the other filters (and the search) as applied: the API's facets in API mode, else
   * counted over the built-in cards. Unknown (no numbers) while an API widget loads, or when the API sent none.
   */
  const chipCounts = (i: number): ((v: string) => number | undefined) => {
    if (mode === 'api') {
      const facet = result?.facets[i];
      return (v) => (facet ? (facet.counts[v] ?? 0) : undefined);
    }
    if (mode === 'loading') return () => undefined;
    const others = matching(builtIn, withFilter(i, []), search);
    return (v) => others.filter((item) => hasValue(item, v)).length;
  };
  // Which filters and options the page offers is decided without the search: a search narrows the counts (shown in
  // the panels) but never hides a filter or an option. API pages keep the facets of their latest answer without a
  // search for this; built-in cards are counted here without it.
  const loadedSearch = JSON.parse(view.resultKey) as ResultKey;
  const unsearched = !loadedSearch.q && !loadedSearch.loc;
  const [baseFacets, setBaseFacets] = useState<ListingsResult['facets'] | null>(null);
  if (mode === 'api' && result && unsearched && result.facets !== baseFacets) setBaseFacets(result.facets);
  const offered = (i: number): ((v: string) => boolean) => {
    if (mode === 'api') {
      const facet = (unsearched ? result?.facets : (baseFacets ?? result?.facets))?.[i];
      return (v) => !facet || (facet.counts[v] ?? 0) > 0;
    }
    if (mode === 'loading') return () => true;
    const others = matching(builtIn, withFilter(i, []), NO_SEARCH);
    return (v) => others.some((item) => hasValue(item, v));
  };
  /** "Show N results" of a draft: counted here over the built-in cards, or by the API (exact, with the search). */
  const counts = useRef(new Map<string, Promise<number>>());
  const draftCount = (i: number) =>
    mode === 'api' && widgetId != null
      ? {
          countFor: (draft: string[]) => {
            const groups = withFilter(i, draft);
            const key = JSON.stringify({ groups, ...search, provider });
            let count = counts.current.get(key);
            if (!count) {
              count = countListings(widgetId, groups, withProviders(search));
              counts.current.set(key, count);
              count.catch(() => counts.current.delete(key));
            }
            return count;
          },
        }
      : { resultsFor: (draft: string[]) => (mode === 'local' ? matching(builtIn, withFilter(i, draft), search).length : null) };
  // Options the page doesn't offer are left out (unless ticked), and so are chips left with none; the search doesn't
  // count here (see offered).
  const bar = shown
    .map((menu) => {
      const of = chipCounts(menu.i);
      const has = offered(menu.i);
      // Date and Available time always show on the directories that have them (Advancement & Workshops, Branded
      // Activations, Camps & Tournaments, Groups & Private Lessons, Leagues & Social Clubs, Trips & Retreats, the
      // facilities), and Availability on the Resources ones, with every option, even before listings have them.
      // Resources' Sport offers every sport of the Resources menu, each counted as it would show (see sportCount).
      const always = ALWAYS_SHOWN.includes(menu.filter.key ?? '') || routeSport(menu.filter);
      const options = menu.options
        .filter((o) => !routeSport(menu.filter) || RESOURCE_SPORTS.has(o.label))
        .filter((o) => always || has(o.value) || chosen[menu.i].includes(o.value))
        .map((o) => ({ ...o, count: routeSport(menu.filter) ? sportCount(o.value) : of(o.value) }));
      return { ...menu, of, options };
    })
    .filter(({ options }) => options.length > 0)
    // The chips A to Z by name.
    .sort((a, b) => chipFor(a.filter, widgetId).name.localeCompare(chipFor(b.filter, widgetId).name));
  // The location field's suggestions: the places of the page's city/destination filters that have results, with their
  // counts (the API's facets, else the built-in cards). Not while an API page loads (no counts yet). The list is the
  // one without a location applied, so a chosen place still offers the others.
  const livePlaces: Place[] | null = loading
    ? null
    : [
        ...new Map(
          menus
            .filter(({ filter }) => LOCATION_KEYS.includes(filter.key ?? ''))
            .flatMap(({ i, options }) => {
              const of = chipCounts(i);
              return options.map((o) => [o.value, { ...o, count: of(o.value) }] as const);
            }),
        ).values(),
      ].filter((p) => p.count !== 0);
  const [places, setPlaces] = useState<Place[]>([]);
  if (livePlaces && !search.loc && JSON.stringify(livePlaces) !== JSON.stringify(places)) setPlaces(livePlaces);
  const sharePlaces = shared?.setPlaces;
  useEffect(() => sharePlaces?.(places), [sharePlaces, places]);
  // Price sorts need a price filter, "Soonest" a month filter (what the cards are tagged with); else only Recommended.
  const sorts = useMemo(
    () => [
      'featured' as const,
      ...(prices.size > 0 ? (['price-asc', 'price-desc'] as const) : []),
      ...(filters.some((f) => f.key === 'alldates') ? (['soonest'] as const) : []),
    ],
    [filters, prices],
  );
  // Placeholders while loading: as many as the built-in cards would show (at most two rows), so the page barely shifts.
  const placeholders = Math.min(Math.max(matching(builtIn, presets).length, 4), 8);

  const vars = {
    '--dir-width': layout.width ?? '1200px',
    '--dir-col-gap': layout.colGap != null ? `${layout.colGap}px` : '0px',
    '--dir-row-gap': layout.rowGap != null ? `${layout.rowGap}px` : '0px',
  } as CSSProperties;

  /** "Clear All": no filters (the kept ones and Resources' route sport as they were) and no search. */
  const clearAll = () => {
    setSearch(NO_SEARCH);
    setProvider([]);
    providersNow.current = undefined;
    const cleared = chosen.map((v, j) => (routeSport(filters[j]) ? [filters[j].preset!] : kept(filters[j]) ? v : []));
    if (sportPicked) applySport(cleared, NO_SEARCH);
    else apply(cleared, NO_SEARCH);
    setSportPicked(false);
  };

  const pager = !loading && totalFound > PAGE_SIZES[0] && (
    <Pager
      className={styles.pager}
      page={pageIndex}
      pageCount={pageCount}
      total={totalFound}
      shown={pageItems.length}
      pageSize={pageSize}
      sizes={PAGE_SIZES}
      loading={view.more}
      disabled={view.pending}
      onPage={goTo}
      onPageSize={choosePageSize}
    />
  );

  /** A listing page's cards (grid or list), new ones fading in. */
  const listingCards = (items: DirectoryItem[], offset: number) => (
    <SavedScope key={display} onView={savable ? () => showSaved(true) : undefined}>
    <div className={display === 'list' ? styles.listingList : `${styles.listingGrid} ${grid.twoUp}`}>
      {items.map((item, i) => (
        <div key={item.id} className={`${styles.listingItem} ${isNew(item.id) ? styles.listItemIn : ''}`}>
          <ListingCard
            card={item}
            view={display}
            variant={listing?.kind === 'facilities' ? 'facility' : 'listing'}
            eager={offset + i < 4}
            facts={rowFacts(item, filters, prices)}
            fallbackImage={(item as AddedItem).fallbackImage}
            savable={mode === 'api'}
            onOpen={() => setOpen(item)}
            onBook={() => setBooking(item)}
            onProject={() => setRequesting({ kind: 'project', item })}
            onPermit={() => setRequesting({ kind: 'permit', item })}
            onClaim={() => setClaiming(item)}
            soldOut={soldOut[`${widgetId}.${item.id}`]}
            place={waitPlaces[`${widgetId}.${item.id}`]}
            onWaitlist={() => setWaiting({ item })}
          />
        </div>
      ))}
    </div>
    </SavedScope>
  );

  /**
   * A listing page's results: the first cards, the partner spotlight (its partner category's CLP Partners), the rest
   * and the pager (fewer cards: the pager first). Facilities show theirs once there are facility partners.
   */
  const listingResults = (setup: ListingSetup) => {
    const spotlight = saved.savedOnly ? null : <PartnerSpotlight section={setup.section} category={setup.partnerCategory} sport={setup.sport} />;
    // Saved opening or closing: the cards on screen are the other list's until its own come, so placeholders instead.
    const savedSwitching = view.pending && savedCrossed;
    if (loading || savedSwitching) {
      // The grid's two full rows: eight cards, trimmed by the CSS to six, four or two as the columns drop.
      return (
        <div className={display === 'list' ? styles.listingList : `${styles.listingGrid} ${grid.twoUp}`} aria-hidden>
          {Array.from({ length: display === 'list' ? placeholders : 8 }, (_, i) => (
            <div key={i} className={`${styles.skeleton} ${display === 'list' ? styles.listingSkeletonRow : styles.listingSkeleton}`} />
          ))}
        </div>
      );
    }
    if (savedFailed) return <SavedFailed onRetry={() => apply(chosen, search)} />;
    const empty = !view.pending && pageItems.length === 0 && saved.savedOnly ? (
      <SavedEmpty noun={SAVED_NOUN[setup.section]} onBrowse={() => showSaved(false)} />
    ) : !view.pending && pageItems.length === 0 && (
      <div className={styles.listingEmpty} role="status">
        {setup.kind === 'facilities' ? 'Nothing matches yet. Try another filter.' : `No results match ${anyChosen ? 'these filters' : 'this page yet'}.`}
        {anyChosen && (
          <>
            {' '}
            <button type="button" className={styles.listingClear} onClick={clearAll}>
              Clear Filters
            </button>
          </>
        )}
      </div>
    );
    const first = pageItems.slice(0, SPOTLIGHT_AFTER);
    const rest = pageItems.slice(SPOTLIGHT_AFTER);
    // Sponsored placements first (with every provider shown), as two wide cards; they are in the results too.
    const strip = stripPage && !saved.savedOnly && provider.length === 0 && sponsored.length > 0 && (
      <SponsoredStrip items={sponsored.slice(0, SPONSORED_STRIP)} factsOf={(item) => rowFacts(item, filters, prices)} onOpen={setOpen} />
    );
    return rest.length > 0 && spotlight ? (
      <>
        {strip}
        {listingCards(first, 0)}
        {spotlight}
        <div className={styles.listingRest}>{listingCards(rest, SPOTLIGHT_AFTER)}</div>
        {pager}
      </>
    ) : (
      <>
        {strip}
        {empty}
        {/* Every card of the page: without a spotlight nothing comes after the first ones. */}
        {pageItems.length > 0 && listingCards(pageItems, 0)}
        {pager}
        {spotlight}
      </>
    );
  };

  return (
    <div ref={topRef} className={`${styles.directory} ${listing ? styles.listing : ''}`} style={vars} data-listing={listing ? '' : undefined}>
      {!shared && (
        <div className={styles.searchSlot}>
          <DirectorySearch query={search.q} location={search.loc} places={places} placeholder={searchPlaceholder(widgetId)} onSearch={(q, loc) => runSearch({ q, loc })} />
        </div>
      )}
      {bar.length === 0 && sorts.length < 2 && builtIn.length === 0 && apiItems.length === 0 ? (
        <div className={styles.noFilters} />
      ) : (
        <div className={styles.bar}>
          <div className={styles.barRow}>
            {saved.savedOnly && listing ? (
              <SavedHeading noun={SAVED_NOUN[listing.section]} onBack={() => showSaved(false)} />
            ) : (
            <>
            <div className={`${styles.filters} ${loading ? styles.busy : ''}`} inert={loading}>
              {/* Listing pages: who provides the listings (the cards' labels), then the filters. */}
              {listing && (
                <>
                  <FilterChip
                    name={providerWord.all}
                    heading={providerWord.heading}
                    icon={<LuBadgeCheck />}
                    plural={providerWord.many}
                    options={PROVIDER_OPTIONS.map(({ value, label }) => ({ value, label, count: providerCounts?.[value] }))}
                    value={provider}
                    open={openFilter === PROVIDER_FILTER}
                    onOpenChange={(isOpen) => setOpenFilter(isOpen ? PROVIDER_FILTER : null)}
                    {...(mode === 'api' && widgetId != null
                      ? { countFor: (draft: string[]) => countListings(widgetId, chosen, { ...search, providers: providersOf(draft) }) }
                      : { resultsFor: (draft: string[]) => (draft.length ? 0 : matching(builtIn, chosen, search).length) })}
                    onApply={(values) => chooseProvider(values)}
                  />
                  <span className={styles.barDivider} aria-hidden />
                </>
              )}
              {bar.map(({ filter, i, options, buckets, of }) => {
                const { name, icon, heading, plural } = chipFor(filter, widgetId);
                const key = filter.key ?? filter.label;
                const common = {
                  name,
                  icon,
                  value: chosen[i],
                  open: openFilter === i,
                  onOpenChange: (isOpen: boolean) => setOpenFilter(isOpen ? i : null),
                  ...draftCount(i),
                  onApply: (values: string[]) => apply(withFilter(i, values)),
                };
                // Resources' Sport: a picked sport shows that sport's listings of this category (no page change);
                // none (cleared) is the route's sport again.
                if (routeSport(filter)) {
                  const asApplied = (values: string[]) => (values.length ? values : [filter.preset!]);
                  return (
                    <FilterChip
                      key={key}
                      {...common}
                      {...(enabled && widgetId != null
                        ? {
                            countFor: (draft: string[]) => {
                              const groups = withFilter(i, asApplied(draft));
                              return asApplied(draft).some(inApi) ? countListings(widgetId, groups, withProviders(search)) : Promise.resolve(matching(builtIn, groups, search).length);
                            },
                          }
                        : { resultsFor: (draft: string[]) => matching(builtIn, withFilter(i, asApplied(draft)), search).length })}
                      value={sportPicked ? chosen[i] : []}
                      single
                      heading={heading}
                      plural={plural}
                      options={options}
                      onApply={(values) => {
                        setSportPicked(values.length > 0);
                        applySport(withFilter(i, asApplied(values)));
                      }}
                    />
                  );
                }
                return buckets ? (
                  <PriceChip key={key} {...common} heading={heading} buckets={buckets} counts={of} />
                ) : (
                  <FilterChip key={key} {...common} heading={heading} plural={plural} options={options} />
                );
              })}
              {search.q && <AppliedPill icon={<LuSearch />} label={`“${search.q}”`} onClear={() => runSearch({ ...search, q: '' })} />}
              {search.loc && <AppliedPill icon={<LuMapPin />} label={search.loc} onClear={() => runSearch({ ...search, loc: '' })} />}
              {anyChosen && (
                <button type="button" className={styles.clearAll} onClick={clearAll}>
                  Clear All
                </button>
              )}
            </div>
            {/* Phones: one Filters button (tenpo's sheet) in place of the pills and the sort menu. */}
            <div className={`${styles.mobileFilters} ${loading ? styles.busy : ''}`} inert={loading}>
              {(bar.length > 0 || sorts.length > 1) && (
                <MobileFilters
                  sections={[
                    // Listing pages: the provider (none ticked: all of them).
                    ...(listing
                      ? [
                          {
                            id: 'provider',
                            heading: providerWord.heading,
                            options: PROVIDER_OPTIONS.map(({ value, label }) => ({ value, label, count: providerCounts?.[value] })),
                            value: provider,
                          },
                        ]
                      : []),
                    ...bar.map(({ filter, i, options }) => ({
                      id: String(i),
                      heading: chipFor(filter, widgetId).heading ?? chipFor(filter, widgetId).name,
                      options,
                      // Resources' Sport: the route's sport is no choice made (see sportPicked).
                      value: routeSport(filter) ? (sportPicked ? chosen[i] : []) : chosen[i],
                      single: routeSport(filter),
                    })),
                  ]}
                  sort={sorts.length > 1 ? { value: sort, options: SORTS.filter((o) => sorts.includes(o.value)) } : undefined}
                  applied={shown.filter(({ filter, i }) => !kept(filter) && chosen[i].length > 0).length + (sportPicked ? 1 : 0) + (provider.length > 0 ? 1 : 0)}
                  countFor={(draft) => {
                    const next = sheetGroups(draft);
                    const choice = sheetProvider(draft);
                    if (!enabled || widgetId == null) return choice.length === 0 ? matching(builtIn, next, search).length : 0;
                    const fromApi = sportIndex >= 0 ? next[sportIndex].some(inApi) : mode === 'api';
                    if (!fromApi) return choice.length === 0 ? matching(builtIn, next, search).length : 0;
                    return countListings(widgetId, next, { ...search, providers: providersOf(choice) });
                  }}
                  onApply={(draft, nextSort) => {
                    const next = sheetGroups(draft);
                    const s = (nextSort as Sort | undefined) ?? sort;
                    setSort(s);
                    const choice = sheetProvider(draft);
                    if (JSON.stringify(choice) !== JSON.stringify(provider)) {
                      if (sportIndex >= 0) setSportPicked((draft[String(sportIndex)] ?? []).length > 0);
                      return chooseProvider(choice, next, search, s);
                    }
                    if (sportIndex >= 0) {
                      setSportPicked((draft[String(sportIndex)] ?? []).length > 0);
                      if (JSON.stringify(next[sportIndex]) !== JSON.stringify(chosen[sportIndex])) return applySport(next, search, s);
                    }
                    apply(next, search, s);
                  }}
                />
              )}
            </div>
            </>
            )}
            <div className={`${styles.sortSlot} ${loading ? styles.busy : ''}`} inert={loading}>
              {savable && !saved.savedOnly && listing && (
                <SavedButton count={savedCount} noun={SAVED_NOUN[listing.section].toLowerCase()} onClick={() => showSaved(true)} />
              )}
              {sorts.length > 1 && (
                <span className={styles.sortDesktop}>
                  <SortSelect value={sort} onChange={chooseSort} options={sorts} />
                </span>
              )}
              <ViewToggle value={display} onChange={chooseView} />
            </div>
          </div>
          {view.error && !loading && !view.pending && !savedFailed && (
            <div className={styles.found} role="status">
              Could not update the results. Please try again.
            </div>
          )}
        </div>
      )}
      {listing && (
        <div className={styles.resultsRow}>
          {/* The count is for screen readers only ("9 results in Dieting & Nutrition"); the row shows the key, centred. */}
          <span className={styles.srOnly} role="status">
            {loading
              ? 'Loading results…'
              : `${totalFound} ${totalFound === 1 ? 'result' : 'results'} ${search.loc ? `near ${search.loc}` : listing.category ? `in ${listing.category}` : ''}`.trim()}
          </span>
          {/* What the cards' labels mean (the new design's key). */}
          <span className={styles.legend}>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchPartner}`} aria-hidden />
              CLP Partner: verified, book on CLP
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchSponsored}`} aria-hidden />
              Sponsored: paid placement
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchCommunity}`} aria-hidden />
              Community: public listing
            </span>
          </span>
        </div>
      )}
      <div className={`${styles.inner} ${view.pending ? styles.pending : ''}`} aria-busy={loading || view.pending}>
        {listing ? (
          listingResults(listing)
        ) : loading && display === 'list' ? (
          <div className={styles.list} aria-hidden>
            {Array.from({ length: Math.min(placeholders, 4) }, (_, i) => (
              <div key={i} className={`${styles.skeleton} ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : loading ? (
          <div className={styles.row} aria-hidden>
            {Array.from({ length: placeholders }, (_, i) => (
              <div key={i} className={`${styles.col} ${styles.skeletonCol}`}>
                <div className={styles.skeleton} />
              </div>
            ))}
          </div>
        ) : /* Cards are keyed by id: those already shown stay (or move, for a new order) and only cards new to the results
             play the fade/scale-in, once, when the new results are there. */
        display === 'list' ? (
          <div key="list" className={styles.list}>
            {pageItems.map((item, i) => (
              <div key={item.id} className={`${styles.listItem} ${isNew(item.id) ? styles.listItemIn : ''}`}>
                <DirectoryRow
                  card={item}
                  eager={i < 6}
                  facts={rowFacts(item, filters, prices)}
                  fallbackImage={(item as AddedItem).fallbackImage}
                  onOpen={() => setOpen(item)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div key="grid" className={styles.row}>
            {pageItems.map((item) => (
              <div key={item.id} className={`${styles.col} ${isNew(item.id) ? styles.colIn : ''}`}>
                <TeamCard card={item} variant="wps" fallbackImage={(item as AddedItem).fallbackImage} onOpen={() => setOpen(item)} />
              </div>
            ))}
          </div>
        )}
        {/* Pager (as the admin's): range, Previous / page numbers / Next, and the page size. Shown once the results
            are more than the smallest page. (A listing page places its own, see listingResults.) */}
        {!listing && pager}
        {!listing && !loading && !view.pending && filtered.length === 0 && emptyShown && (
          <div className={styles.emptyWrap} role="status">
            <div className={styles.empty}>No Results Found</div>
          </div>
        )}
      </div>

      {open && <BioModal card={open} variant="wps" onClose={() => setOpen(null)} />}
      {booking && widgetId != null && (
        <BookingModal
          item={booking}
          widgetId={widgetId}
          facts={rowFacts(booking, filters, prices)}
          onClose={() => setBooking(null)}
          onJoinWaitlist={(date) => {
            setBooking(null);
            setWaiting({ item: booking, date });
          }}
        />
      )}
      {waiting && widgetId != null && (
        <WaitlistModal item={waiting.item} widgetId={widgetId} facts={rowFacts(waiting.item, filters, prices)} date={waiting.date} onClose={() => setWaiting(null)} />
      )}
      {claiming && widgetId != null && <ClaimModal item={claiming} widgetId={widgetId} onClose={() => setClaiming(null)} />}
      {requesting && widgetId != null && (
        <RequestModal
          kind={requesting.kind}
          item={requesting.item}
          widgetId={widgetId}
          facts={rowFacts(requesting.item, filters, prices)}
          services={filters.find((f) => f.key === SERVICE_FILTER)?.options.filter((o) => o.value) ?? []}
          onClose={() => setRequesting(null)}
        />
      )}
    </div>
  );
}
