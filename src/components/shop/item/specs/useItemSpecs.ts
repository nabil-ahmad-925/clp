'use client';

import { useState } from 'react';
import type { StudioData } from '../../studio/engine/types';

/**
 * Build to Your Specs on the product page (the client's rules): one choice per spec option, the tech pack / sketch /
 * sample photo uploads CLP allows or requires (a file up to 350 KB, or a link), and Make a Sample First when offered.
 * `check` says what's missing before the quote request goes; `payload` is what the API checks against the product's
 * (clp-api shared/specs-model.mjs validateRequestSpecs). These items always end in Request a Quote.
 */
export type Specs = NonNullable<StudioData['specs']>;
export type Kind = 'techpack' | 'sketch' | 'photo';
export type SpecFile = { name: string; data?: string; link?: string };
export const KINDS: [Kind, string][] = [
  ['techpack', 'Tech pack'],
  ['sketch', 'Sketch'],
  ['photo', 'Sample photo'],
];
export const ACCEPT: Record<Kind, string[]> = { techpack: ['pdf', 'ai', 'eps', 'svg', 'png', 'jpg', 'jpeg', 'xlsx', 'xls'], sketch: ['pdf', 'png', 'jpg', 'jpeg', 'svg'], photo: ['png', 'jpg', 'jpeg'] };
export const MAX_BYTES = 350 * 1024;
const signed = (p: number) => `${p > 0 ? '+' : '−'}$${Math.abs(p).toFixed(2)}`;

export function useItemSpecs(specs: Specs | undefined) {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Partial<Record<Kind, SpecFile>>>({});
  const [sample, setSample] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const each = specs ? specs.options.reduce((a, o) => a + (o.vals.find((v) => v.v === picks[o.id])?.p ?? 0), 0) : 0;
  const check = () => {
    if (!specs) return '';
    setMissing([...specs.options.filter((o) => !picks[o.id]).map((o) => o.id), ...KINDS.filter(([k]) => specs.uploads[k] === 'required' && !files[k]).map(([k]) => k)]);
    const o = specs.options.find((x) => !picks[x.id]);
    if (o) return `Choose the ${o.n.toLowerCase()}.`;
    const k = KINDS.find(([x]) => specs.uploads[x] === 'required' && !files[x]);
    return k ? `Add your ${k[1].toLowerCase()} (a file or a link).` : '';
  };
  const line = () => {
    if (!specs) return '';
    const parts = specs.options.map((o) => {
      const v = o.vals.find((x) => x.v === picks[o.id]);
      return `${o.n} ${v?.n ?? '?'}${v?.p ? ` (${signed(v.p)})` : ''}`;
    });
    return `Specs: ${parts.join(', ')}${sample ? ` · sample first ($${specs.sample.price}, ${specs.sample.days} days)` : ''}`;
  };
  return {
    specs,
    picks,
    pick: (id: string, v: string) => (setPicks((p) => ({ ...p, [id]: v })), setMissing((m) => m.filter((x) => x !== id))),
    files,
    setFile: (k: Kind, f: SpecFile | null) => {
      setFiles((x) => ({ ...x, [k]: f ?? undefined }));
      if (f) setMissing((m) => m.filter((x) => x !== k));
    },
    sample,
    setSample,
    missing,
    each,
    check,
    /** The brief's line: each choice and what it adds. */
    line,
    payload: () => (specs ? { picks, files: KINDS.flatMap(([k]) => (files[k] ? [{ kind: k, ...files[k] }] : [])), sample } : null),
  };
}
export type ItemSpecs = ReturnType<typeof useItemSpecs>;
