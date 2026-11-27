'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { WsItem } from '@/content/wholesale';
import { accountReady } from '../../account/syncAccount';
import { deleteStudioDesign, myStudioDesign, myStudioDesigns, saveStudioDesign, type StudioDoc, type StudioRow } from '@/content/wsStudio';
import { dropLocalDraft, keepLocalDraft, localDraft, localDrafts, onLocalDrafts } from '@/content/wsStudioDrafts';
import type { SavedDraft } from './actions';

/**
 * An item's studio design and where it's kept: a guest's in this browser (content/wsStudioDrafts.ts), a partner's as
 * one of their saved designs (content/wsStudio.ts). `keep` saves a moment after the last change (one save at a time,
 * the latest wins); `saveAs` names it and saves now. `list` is My designs.
 */
const WAIT = { guest: 800, partner: 3000 };
const docOf = (d: StudioDoc): StudioDoc => ({ doc: d.doc, look: d.look, color: d.color, qty: d.qty, name: d.name, help: d.help });
const layersOf = (d: StudioDoc) => Object.values(d.doc.els).flat().filter((e) => e.k !== 'tpl').length;

function useLocalList() {
  const raw = useSyncExternalStore(onLocalDrafts, () => JSON.stringify(localDrafts().map((d) => [d.itemId, d.updated])), () => '[]');
  return raw;
}

/** `want`: a saved design to open (its id), else the latest one for this item. */
export function useStudioSave(item: WsItem, partner: boolean, want = '') {
  const [doc, setDoc] = useState<StudioDoc | null>(() => (partner ? null : localDraft(item.id)));
  const [id, setId] = useState('');
  const [saved, setSaved] = useState(() => (partner ? 0 : (localDraft(item.id)?.updated ?? 0)));
  const [loading, setLoading] = useState(partner);
  const [error, setError] = useState('');
  const [rows, setRows] = useState<StudioRow[] | null>(null);
  const localKey = useLocalList();
  const latest = useRef<StudioDoc | null>(null);
  const idRef = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flight = useRef<Promise<void> | null>(null);

  // Signed in after the page opened (or the session was read a moment late): the guest's copy is joined to the account
  // by sign-in, and the account's is loaded below.
  const [mode, setMode] = useState(partner);
  if (mode !== partner) {
    setMode(partner);
    setDoc(partner ? null : localDraft(item.id));
    setSaved(partner ? 0 : (localDraft(item.id)?.updated ?? 0));
    setLoading(partner);
  }

  // A partner's saved design for this item (the latest), loaded once sign-in has joined a guest's drafts.
  useEffect(() => {
    if (!partner) return;
    let live = true;
    accountReady()
      .then(() => (want ? { items: [{ id: want, updatedAt: '' }] } : myStudioDesigns('', item.id)))
      .then(async (r) => {
        const row = r.items[0];
        if (!row || !live) return;
        const full = await myStudioDesign(row.id);
        if (!live || !full?.design?.studio || full.itemId !== item.id) return;
        idRef.current = row.id;
        setId(row.id);
        setDoc(full.design.studio);
        setSaved(Date.parse(row.updatedAt) || Date.now());
      })
      .catch(() => live && setError('Could not load your saved design. Your changes still save.'))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [partner, item.id, want]);

  const push = useCallback(async () => {
    const d = latest.current;
    if (!d) return;
    if (!partner) {
      keepLocalDraft(item.id, d);
      setSaved(Date.now());
      return;
    }
    // One save at a time: the next waits, then sends whatever is latest then.
    while (flight.current) await flight.current;
    const run = (async () => {
      try {
        const sent = docOf(latest.current ?? d);
        const next = await saveStudioDesign(idRef.current, item.id, item.min, sent);
        idRef.current = next;
        setId(next);
        setSaved(Date.now());
        setError('');
        // My designs shows it straight away (newest first).
        const row: StudioRow = { id: next, itemId: item.id, name: sent.name, color: sent.color, layers: layersOf(sent), updatedAt: new Date().toISOString() };
        setRows((list) => (list ? [row, ...list.filter((x) => x.id !== next)] : list));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not save your design.');
      }
    })();
    flight.current = run;
    await run;
    flight.current = null;
  }, [partner, item.id, item.min]);

  /** A change: kept now, saved shortly. */
  const keep = useCallback(
    (d: StudioDoc) => {
      latest.current = d;
      setDoc(d);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void push(), partner ? WAIT.partner : WAIT.guest);
    },
    [push, partner],
  );
  /** Saves what's pending now (closing the studio, finishing). */
  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    await push();
  }, [push]);
  // Leaving with a change still waiting (the studio closed, the page hidden): send it now instead of dropping it.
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

  const refresh = useCallback(() => {
    if (!partner) return;
    myStudioDesigns().then((r) => setRows(r.items), () => setRows([]));
  }, [partner]);

  const remove = useCallback(
    async (d: SavedDraft) => {
      if (!partner) return dropLocalDraft(d.itemId);
      await deleteStudioDesign(d.key);
      setRows((list) => (list ?? []).filter((x) => x.id !== d.key));
    },
    [partner],
  );

  const list: SavedDraft[] = partner
    ? (rows ?? []).map((r) => ({ key: r.id, itemId: r.itemId, name: r.name, color: r.color, updated: Date.parse(r.updatedAt) || 0, layers: r.layers }))
    : (JSON.parse(localKey) as [string, number][]).map(([itemId]) => localDraft(itemId)).filter((d): d is NonNullable<typeof d> => Boolean(d)).map((d) => ({ key: d.itemId, itemId: d.itemId, name: d.name, color: d.color, updated: d.updated, layers: layersOf(d) }));

  return { doc, keep, flush, saved, loading, error, list, listLoading: partner && rows === null, refresh, remove, current: partner ? id : doc ? item.id : '' };
}
export type StudioSave = ReturnType<typeof useStudioSave>;
