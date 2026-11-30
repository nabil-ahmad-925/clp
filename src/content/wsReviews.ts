import { cartId } from './cart';
import { call, read } from './partnerPages';
import { partnerCall } from './partnerSession';
import { mfg } from './manufacturingApi';

/**
 * A Wholesale item's reviews and questions (clp-api shared/ws-reviews-routes.mjs, on the Manufacturing API): the
 * product page's list, a page at a time with its filters and sort done by the API; asking a question and marking a
 * review helpful (this browser's cart id keeps its own); a partner's review from one of their orders.
 */
export type ReviewSummary = { avg: number; count: number; dist: number[]; again: number; photos: number };
export type Review = {
  id: string;
  name: string;
  team: string;
  teamType: string;
  verified: boolean;
  date: string;
  rating: number;
  title: string;
  text: string;
  color: string;
  size: string;
  method: string;
  qty: number;
  photos: string[];
  helpful: number;
  reply?: { text: string; at: string };
};
export type Question = { id: string; question: string; asker: string; date: string; answer?: { text: string; by: string; at: string } };
export type ReviewSort = 'recent' | 'helpful' | 'high' | 'low' | 'photos';
export type ReviewFilters = { star: number; photos: boolean; verified: boolean; type: string; sort: ReviewSort };
type Head = { summary: ReviewSummary; questions: number; nextCursor: string | null; total: number };
export type ReviewsPage = Head & { items: Review[]; voted: string[] };
export type QuestionsPage = Head & { items: Question[]; mine: Question[] };

export const TEAM_TYPES = ['Youth club', 'School', 'Adult league', 'Event or company'];
export const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
export const NO_FILTERS: ReviewFilters = { star: 0, photos: false, verified: false, type: '', sort: 'recent' };
const PER_PAGE = 5;

const base = (itemId: string) => mfg(`/wholesale-reviews/${encodeURIComponent(itemId)}`);

/** A page of the item's reviews (filtered and sorted by the API), with its rating and question count. */
export function loadReviews(itemId: string, f: ReviewFilters, cursor = '') {
  const qs = new URLSearchParams({ tab: 'reviews', limit: String(PER_PAGE), sort: f.sort, cart: cartId() });
  if (f.star) qs.set('star', String(f.star));
  if (f.photos) qs.set('photos', '1');
  if (f.verified) qs.set('verified', '1');
  if (f.type) qs.set('type', f.type);
  if (cursor) qs.set('cursor', cursor);
  return read<ReviewsPage>(`${base(itemId)}?${qs}`);
}

/** A page of the item's answered questions, and the ones this browser asked that wait for an answer. */
export function loadQuestions(itemId: string, cursor = '') {
  const qs = new URLSearchParams({ tab: 'questions', limit: String(PER_PAGE), cart: cartId() });
  if (cursor) qs.set('cursor', cursor);
  return read<QuestionsPage>(`${base(itemId)}?${qs}`);
}

/** Anyone asks (never retried: it would be asked twice). */
export const askQuestion = (itemId: string, question: string, name: string) =>
  call<{ item: Question }>(base(itemId), { method: 'POST', body: JSON.stringify({ kind: 'question', question, name, cartId: cartId() }) }).then((r) => r.item);

/** This browser finds a review helpful (or takes it back): the review's count after it. */
export const markHelpful = (itemId: string, reviewId: string, on: boolean) =>
  call<{ helpful: number; on: boolean }>(base(itemId), { method: 'POST', body: JSON.stringify({ kind: 'helpful', reviewId, on, cartId: cartId() }) });

// --- A partner's review -----------------------------------------------------------------------------------------------

export type ReviewableOrder = { id: string; placedAt: string; qty: number; styles: { name: string; qty: number }[]; color: string; reviewed: boolean };
export type MyReview = Review & { requestId: string; hidden: boolean };
export type ReviewInput = { requestId: string; rating: number; title: string; text: string; color: string; size: string; teamType: string; showTeam: boolean; photos: string[] };

/** Their orders of the item (each can be reviewed once) and the reviews they wrote of it. */
export const myReviewState = (itemId: string) => partnerCall<{ orders: ReviewableOrder[]; reviews: MyReview[] }>(mfg(`/my/wholesale-reviews?itemId=${encodeURIComponent(itemId)}`));
/** Writes (or changes) their review of one of their orders. */
export const postReview = (input: ReviewInput) => partnerCall<{ review: Review }>(mfg('/my/wholesale-reviews'), { method: 'POST', body: JSON.stringify(input) }).then((r) => r.review);
