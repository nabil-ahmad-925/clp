'use client';

import { useCallback, useEffect, useState } from 'react';
import { askQuestion, loadQuestions, loadReviews, markHelpful, NO_FILTERS, type Question, type Review, type ReviewFilters, type ReviewSummary } from '@/content/wsReviews';

type Reviews = { items: Review[]; total: number; next: string | null; summary: ReviewSummary; questions: number; voted: string[] };

/**
 * The item's reviews: the first page for the filters (the API filters, sorts and pages), Show More for the next, and
 * this browser's helpful votes. Loaded with the page, so the row's rating and counts show while it's closed.
 */
export function useReviews(itemId: string) {
  const [f, setF] = useState<ReviewFilters>(NO_FILTERS);
  const [data, setData] = useState<Reviews | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  // The filters changed: the list waits for its new first page (the rating stays).
  const [stale, setStale] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    loadReviews(itemId, f).then(
      (p) => live && (setData({ items: p.items, total: p.total, next: p.nextCursor, summary: p.summary, questions: p.questions, voted: p.voted }), setFailed(false), setStale(false)),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [itemId, f, attempt]);
  const more = async () => {
    if (!data?.next || busy) return;
    setBusy(true);
    try {
      const p = await loadReviews(itemId, f, data.next);
      setData((d) => d && { ...d, items: [...d.items, ...p.items.filter((x) => !d.items.some((y) => y.id === x.id))], next: p.nextCursor, total: p.total, voted: [...new Set([...d.voted, ...p.voted])] });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  /** Found it helpful (or not): the count moves at once and is put right by the API's answer. */
  const helpful = async (id: string) => {
    if (!data) return;
    const on = !data.voted.includes(id);
    const set = (count: (n: number) => number, voted: string[]) => setData((d) => d && { ...d, voted, items: d.items.map((x) => (x.id === id ? { ...x, helpful: count(x.helpful) } : x)) });
    const before = data.voted;
    set((n) => n + (on ? 1 : -1), on ? [...before, id] : before.filter((x) => x !== id));
    try {
      const r = await markHelpful(itemId, id, on);
      set(() => r.helpful, on ? [...new Set([...before, id])] : before.filter((x) => x !== id));
    } catch {
      set((n) => n + (on ? -1 : 1), before);
    }
  };
  const filter = (patch: Partial<ReviewFilters>) => (setStale(true), setF((x) => ({ ...x, ...patch })));
  return { f, filter, clear: () => filter(NO_FILTERS), data, failed, busy, stale, more, helpful, reload: useCallback(() => (setFailed(false), setAttempt((n) => n + 1)), []) };
}

/** The item's answered questions (Show More for the next) and the ones this browser asked, waiting for CLP. */
export function useQuestions(itemId: string, open: boolean) {
  const [data, setData] = useState<{ items: Question[]; mine: Question[]; total: number; next: string | null } | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open) return;
    let live = true;
    loadQuestions(itemId).then(
      (p) => live && (setData({ items: p.items, mine: p.mine, total: p.total, next: p.nextCursor }), setFailed(false)),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [itemId, open, attempt]);
  const more = async () => {
    if (!data?.next || busy) return;
    setBusy(true);
    try {
      const p = await loadQuestions(itemId, data.next);
      setData((d) => d && { ...d, items: [...d.items, ...p.items], next: p.nextCursor, total: p.total });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  /** Asks: it shows at once as theirs, waiting for an answer. */
  const ask = async (question: string, name: string) => {
    const q = await askQuestion(itemId, question, name);
    setData((d) => (d ? { ...d, mine: [q, ...d.mine] } : { items: [], mine: [q], total: 0, next: null }));
  };
  return { data, failed, busy, more, ask, reload: () => (setFailed(false), setAttempt((n) => n + 1)) };
}
