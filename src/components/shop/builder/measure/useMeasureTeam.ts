'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { sizeOf } from '@/components/measure/engine';
import { PartnerApiError } from '@/content/partnerPages';
import { mDone, personIn, saveTeam, sendLinks, startTeam, type MPerson, type MPersonIn, type MTeam, type TeamChange } from '@/content/wsMeasure';
import type { MtSnap } from '../types';

/**
 * A partner's made-to-measure team for the item (the design's mtS and its actions, kept on the API): loaded, or started,
 * when the panel opens; each change saved with the team's version (a stale copy reloads with a message). `snap` hands
 * the builder what the design keeps: the team, how many are done, and the sizes it counts.
 */
const message = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong. Please try again.');

/** The size each person counts as: their standard or adjusted size, else their measurements', else M. */
const sizeFor = (t: MTeam, p: MPerson) => (p.z && (p.st === 'std' || t.mode === 'adj') ? p.z : sizeOf(p.m) || p.z || 'M');
export function snapOf(t: MTeam): MtSnap {
  const sizes: Record<string, number> = {};
  for (const p of t.people) sizes[sizeFor(t, p)] = (sizes[sizeFor(t, p)] ?? 0) + 1;
  return { id: t.id, total: t.people.length, done: t.people.filter(mDone).length, locked: t.locked, mode: t.mode, sizes };
}

export type TeamApi = ReturnType<typeof useMeasureTeam>;

export function useMeasureTeam(itemId: string, on: boolean, snap: (s: MtSnap) => void, toast: (m: string) => void) {
  const [team, setTeam] = useState<MTeam | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const snapRef = useRef(snap);
  useEffect(() => void (snapRef.current = snap));
  const take = useCallback((t: MTeam) => (setTeam(t), snapRef.current(snapOf(t))), []);
  const load = useCallback(async () => {
    setError('');
    try {
      take(await startTeam(itemId));
    } catch (err) {
      setError(message(err));
    }
  }, [itemId, take]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads (or starts) the team when the panel opens
    if (on) void load();
  }, [on, load]);
  const run = async <T,>(fn: (t: MTeam) => Promise<T>, after: (r: T) => MTeam): Promise<T | null> => {
    if (!team) return null;
    setBusy(true);
    setError('');
    try {
      const r = await fn(team);
      take(after(r));
      return r;
    } catch (err) {
      setError(message(err));
      // Someone (or their private link) changed it meanwhile: show the latest.
      if (err instanceof PartnerApiError && err.code === 'CONFLICT') void load();
      return null;
    } finally {
      setBusy(false);
    }
  };
  const save = (change: TeamChange) => run((t) => saveTeam(t, change), (t) => t);
  const people = (fn: (list: MPersonIn[]) => MPersonIn[]) => save({ people: fn((team?.people ?? []).map((p) => personIn(p))) });
  return {
    team,
    error,
    busy,
    reload: load,
    add: (p: MPersonIn) => people((l) => [...l, p]),
    addMany: (list: MPersonIn[]) => people((l) => [...l, ...list]),
    remove: (id: string) => people((l) => l.filter((p) => p.id !== id)),
    enter: (id: string, enter: NonNullable<MPersonIn['enter']>) => people((l) => l.map((p) => (p.id === id ? { ...p, enter } : p))),
    due: (due: string) => save({ due }),
    lock: (locked: boolean) => save({ locked }),
    send: async (body: { ids?: string[]; remind?: boolean }) => {
      const r = await run((t) => sendLinks(t, body), (x) => x.team);
      if (!r) return;
      const parts = [r.sent.length ? `${body.remind ? 'Reminder' : 'Private link'} sent to ${r.sent.length} ${r.sent.length === 1 ? 'person' : 'people'}` : '', r.failed.length ? `couldn’t e-mail ${r.failed.join(', ')}, copy their link instead` : '', r.noEmail.length ? `no e-mail for ${r.noEmail.join(', ')}, copy their link` : ''].filter(Boolean);
      toast(parts.join(' · ') || 'No one to send to');
    },
  };
}
