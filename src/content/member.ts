import { mfg } from './manufacturingApi';
import { call, retryBusy } from './partnerPages';
import { partnerCall } from './partnerSession';

/**
 * A member's own account on the site (My Account, /account/): the Partner Dashboard design's member pages. Each page
 * reads its rows from the Lambda that holds them, found by the account's email (clp-api shared/email-key.mjs), on the
 * Manufacturing API.
 */

/** Contact & Consent: the partners the member shares their email with, CLP's own news, and texts. */
export type MemberConsent = {
  email: string;
  partners: { partnerId: string; name: string; slug: string; on: boolean; since: string; forChild: string }[];
  clp: { email: boolean };
  /** No text sender yet: both rows show off and can't be switched on. */
  texts: { available: boolean; marketing: boolean; booking: boolean };
};
export type ConsentChange = { partnerId: string; on: boolean } | { clp: 'email'; on: boolean };

export const fetchConsent = () => retryBusy(() => partnerCall<MemberConsent>(mfg('/my/member/consent')));
export const saveConsent = (change: ConsentChange) => partnerCall<MemberConsent>(mfg('/my/member/consent'), { method: 'PUT', body: JSON.stringify(change) });

/** A status as the API words it, with its colour. */
export type MemberStatus = { label: string; tone: 'green' | 'gold' | 'red' | 'grey' };

/** Orders & Pre-Orders: one row per store order (a checkout with two stores is two rows) or pre-order order. */
export type MemberOrder = {
  kind: 'order' | 'preorder';
  id: string;
  number: string;
  createdAt: string;
  items: { name: string; option: string; qty: number; image: string }[];
  soldBy: string;
  madeBy: string;
  total: number;
  status: MemberStatus;
  delivery: 'ship' | 'pickup' | 'handout';
  event?: string;
  /** The buyer's own page for it (its secret link). */
  link: string;
};
export type MemberPage<T> = { items: T[]; next: string | null };

const withCursor = (path: string, cursor?: string | null) => (cursor ? `${path}?cursor=${encodeURIComponent(cursor)}` : path);
export const fetchOrders = (cursor?: string | null) => retryBusy(() => partnerCall<MemberPage<MemberOrder>>(mfg(withCursor('/my/member/orders', cursor))));

/** My Bookings: one booking, with the guest's own signed link (its page, ticket and Cancel). */
export type MemberBooking = {
  id: string;
  ref: string;
  title: string;
  subtitle: string;
  date: string;
  startTime: string;
  endTime: string;
  who: string;
  soldBy: string;
  total: number | null;
  status: MemberStatus;
  /** Everything signed (Cleared to Play); null when the booking isn't on (requested or cancelled). */
  cleared: boolean | null;
  canCancel: boolean;
  cancelBy: string;
  token: string;
  link: string;
  ticket: string;
  createdAt: string;
};
export type MemberUpcoming = { upcoming: number; notCleared: number; items: MemberBooking[] };

export const fetchBookings = (cursor?: string | null) => retryBusy(() => partnerCall<MemberPage<MemberBooking>>(mfg(withCursor('/my/member/bookings', cursor))));
export const fetchUpcoming = () => retryBusy(() => partnerCall<MemberUpcoming>(mfg('/my/member/bookings?view=upcoming')));
/** Cancels with the booking's own signed link (the same as its page's Cancel), up to its free-cancellation day. */
export const cancelMemberBooking = (b: MemberBooking) =>
  call<{ booking: { status: string } }>(`/bookings/${encodeURIComponent(b.id)}/cancel`, { method: 'POST', body: JSON.stringify({ token: b.token }) });

/** Reviews to Write: sessions with a CLP Partner they were checked in at and haven't reviewed (Write Review opens the booking page). */
export const fetchReviewsToWrite = () => retryBusy(() => partnerCall<{ items: MemberBooking[] }>(mfg('/my/member/bookings?view=reviews')));

/** Household & Guardians: the member's kids, the other guardians and the adults approved to pick each kid up. */
export type HouseholdKid = { id: string; name: string; born: number; note?: string };
export type HouseholdAdult = { id: string; role: 'guardian' | 'pickup'; name: string; relation?: string; email?: string; phone?: string; kids?: string[]; vehicle?: string; payShare?: number };
export type Household = { kids: HouseholdKid[]; adults: HouseholdAdult[] };
export type HouseholdState = { household: Household; version: string };

export const fetchHousehold = () => retryBusy(() => partnerCall<HouseholdState>(mfg('/my/member/household')));
/** Saves the whole household over the version read (409 HOUSEHOLD_CHANGED when another device saved first). */
export const saveHousehold = (household: Household, version: string) => partnerCall<HouseholdState>(mfg('/my/member/household'), { method: 'PUT', body: JSON.stringify({ household, version }) });
