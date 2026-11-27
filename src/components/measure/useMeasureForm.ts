'use client';

import { useState } from 'react';
import type { MEntry, MMode, MTemplate } from '@/content/wsMeasure';
import { draftOf, switchUnit, tryEntry, type Draft, type Tried, type Unit } from './engine';

/**
 * One person's form as it's filled in (the design's MT.t): the values in the unit shown, fit, adult or youth, a
 * standard size, adjustments, what to fix, and the one-time "send anyway" after a warning (typing clears it).
 */
export type MeasureForm = ReturnType<typeof useMeasureForm>;

export function useMeasureForm(T: MTemplate, mode: MMode, start: Partial<MEntry>, unit: Unit) {
  const [d, setD] = useState<Draft>(() => draftOf(T, start, unit));
  const [e, setE] = useState<Record<string, string>>({});
  const [w, setW] = useState<Record<string, string>>({});
  const [ack, setAck] = useState(false);
  const [guide, setGuide] = useState(false);
  const [info, setInfo] = useState<string[]>([]);
  const edit = (next: Partial<Draft>) => (setD((x) => ({ ...x, ...next })), setAck(false));
  return {
    d,
    e,
    w,
    ack,
    guide,
    info,
    T,
    mode,
    type: (k: string, v: string) => (setD((x) => ({ ...x, typed: { ...x.typed, [k]: v.slice(0, 20) } })), setAck(false)),
    unit: (u: Unit) => setD((x) => switchUnit(T, x, u)),
    fit: (fit: string) => edit({ fit }),
    grp: (grp: 'a' | 'y') => edit({ grp }),
    size: (z: string) => edit({ z }),
    adj: (k: string, v: number) => setD((x) => ({ ...x, adj: { ...x.adj, [k]: v } })),
    toggleGuide: () => setGuide((g) => !g),
    toggleInfo: (k: string) => setInfo((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k])),
    /** The entry to send, or the problems shown on the form. */
    attempt: (): Tried => {
      const r = tryEntry(T, mode, d, ack);
      if (r.ok) return (setE({}), setW({}), r);
      setE(r.e);
      setW(r.w);
      // Only warnings: the next try sends anyway.
      setAck(!Object.keys(r.e).length);
      return r;
    },
  };
}
