'use client';

import { useEffect, useRef, useState } from 'react';
import { useSavedIds, type SavedKind } from './savedStore';

/**
 * How many of this device's saved `kind` a list has: the Saved pill's number, counted by the list's own endpoint with
 * the saved ids (`count`, e.g. &ids=…&count=1). `scope` names what the list shows (its widget and presets, its
 * category); null: no pill. 0 with nothing saved (no request); the last count while a new one loads.
 */
export function useSavedCount(kind: SavedKind, scope: string | null, count: (ids: string[]) => Promise<number>) {
  const ids = useSavedIds(kind);
  const key = scope !== null && ids.length ? JSON.stringify([scope, ids]) : '';
  const counter = useRef(count);
  useEffect(() => {
    counter.current = count;
  });
  const [counted, setCounted] = useState<{ key: string; n: number } | null>(null);
  useEffect(() => {
    if (!key) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const [, list] = JSON.parse(key) as [string, string[]];
    // A busy API (429/503) gets two more tries: a failed count would leave the pill at its last number.
    const tryCount = (attempt: number) =>
      counter.current(list).then(
        (n) => live && setCounted({ key, n }),
        () => {
          if (live && attempt < 3) timer = setTimeout(() => tryCount(attempt + 1), 600 * attempt);
        },
      );
    tryCount(1);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [key]);
  if (!key) return 0;
  return counted?.n ?? 0;
}
