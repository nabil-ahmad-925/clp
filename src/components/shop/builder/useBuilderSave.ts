'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import { myBuilderDesign, myBuilderDesigns, saveBuilderDesign, type BuilderSaved } from '@/content/wsBuilder';
import { dropLocalBuilderDraft, keepLocalBuilderDraft, localBuilderDraft } from '@/content/wsBuilderDrafts';
import { accountReady } from '../../account/syncAccount';
import type { BuilderDoc } from './useBuilderState';

/**
 * An item's builder design and where it's kept (the design's BDD): a guest's in this browser, a partner's as one of
 * their saved designs. `keep` saves a moment after the last change (one save at a time, the latest wins), `flush`
 * saves now, `clear` starts over.
 */
const WAIT = { guest: 800, partner: 3000 };

/** `on`: the item has a live builder (nothing is loaded otherwise). */
export function useBuilderSave(item: WsItem, partner: boolean, name: string, on: boolean) {
  const [doc, setDoc] = useState<BuilderDoc | null>(() => (partner ? null : localBuilderDraft(item.id)));
  const [saved, setSaved] = useState(() => (partner ? 0 : (localBuilderDraft(item.id)?.updated ?? 0)));
  const [loading, setLoading] = useState(partner);
  const [error, setError] = useState('');
  const latest = useRef<BuilderDoc | null>(null);
  const idRef = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flight = useRef<Promise<void> | null>(null);
  // Signed in after the page opened (or the session was read a moment late): the guest's copy isn't theirs to keep
  // here, sign-in joins it to the account, and the account's is loaded below.
  const [mode, setMode] = useState(partner);
  if (mode !== partner) {
    setMode(partner);
    setDoc(partner ? null : localBuilderDraft(item.id));
    setSaved(partner ? 0 : (localBuilderDraft(item.id)?.updated ?? 0));
    setLoading(partner);
  }

  useEffect(() => {
    if (!partner || !on) return;
    let live = true;
    // After sign-in has joined a guest's drafts (else the joined one isn't found and a second copy is saved).
    accountReady()
      .then(() => myBuilderDesigns(item.id))
      .then(async (r) => {
        const row = r.items[0];
        if (!row || !live) return;
        const full = await myBuilderDesign(row.id);
        const b = full?.design?.builder;
        if (!live || !b || full.itemId !== item.id) return;
        idRef.current = row.id;
        setDoc({ tid: b.tid, sel: b.sel, ups: b.ups ?? [], step: b.step ?? '', visited: b.visited ?? [] });
        setSaved(Date.parse(row.updatedAt) || Date.now());
      })
      .catch(() => live && setError('Could not load your saved design. Your changes still save.'))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [partner, item.id, on]);

  const push = useCallback(async () => {
    const d = latest.current;
    if (!d) return;
    if (!partner) {
      keepLocalBuilderDraft(item.id, name, d);
      setSaved(Date.now());
      return;
    }
    while (flight.current) await flight.current;
    const run = (async () => {
      try {
        const now = latest.current ?? d;
        const body: BuilderSaved = { ...now, name };
        idRef.current = await saveBuilderDesign(idRef.current, item.id, body);
        setSaved(Date.now());
        setError('');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not save your design.');
      }
    })();
    flight.current = run;
    await run;
    flight.current = null;
  }, [partner, item.id, name]);

  const keep = useCallback(
    (d: BuilderDoc) => {
      latest.current = d;
      setDoc(d);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void push(), partner ? WAIT.partner : WAIT.guest);
    },
    [push, partner],
  );
  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    await push();
  }, [push]);
  /** Start over: the draft goes (a partner's saved design stays in their account until replaced by the next change). */
  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    latest.current = null;
    setDoc(null);
    setSaved(0);
    if (!partner) dropLocalBuilderDraft(item.id);
  }, [partner, item.id]);
  // Leaving with a change still waiting (the builder closed, the page hidden): send it now instead of dropping it.
  useEffect(() => {
    const out = () => {
      if (!timer.current) return;
      clearTimeout(timer.current);
      timer.current = null;
      void push();
    };
    window.addEventListener('pagehide', out);
    return () => (window.removeEventListener('pagehide', out), out());
  }, [push]);
  return { doc, keep, flush, clear, saved, loading, error };
}
export type BuilderSave = ReturnType<typeof useBuilderSave>;
