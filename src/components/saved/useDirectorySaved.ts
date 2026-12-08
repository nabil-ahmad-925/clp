'use client';

import { useEffect, useRef, useState } from 'react';
import { NO_SEARCH, type Search } from '@/components/sections/DirectorySearch';
import { savedIds, useSavedIds } from './savedStore';

/** What the directory gives the Saved view when it opens or closes it (this render's). */
export type SavedDirectory = {
  chosen: string[][];
  search: Search;
  setSearch: (s: Search) => void;
  /** The directory's request from the first page: these filter groups, this search (its saved ids from `ids()`). */
  apply: (groups: string[][], search: Search) => void;
  /** The page's own presets (its sport): the Saved view keeps them, the other filters are set aside. */
  presets: string[][];
  toTop: () => void;
};

/**
 * A listing directory's Saved view: this device's saved listings of the page alone, read by the directory's own list
 * request with &ids= (filtered, sorted and paged by the API as any other filter). Leaving it brings the filters and
 * search back as they were. A heart taken off in it takes the card out at once (with Undo in the note): the directory
 * says how to run its request again with `follow`.
 */
export function useDirectorySaved() {
  const [savedOnly, setSavedOnly] = useState(false);
  // The ids the requests send while the view is open (undefined: closed, every listing).
  const sending = useRef<string[] | undefined>(undefined);
  const before = useRef<{ groups: string[][]; search: Search } | null>(null);
  const rerun = useRef<() => void>(() => {});

  const ids = useSavedIds('listings');
  useEffect(() => {
    if (!sending.current) return;
    sending.current = ids;
    rerun.current();
  }, [ids]);

  const show = (on: boolean, d: SavedDirectory) => {
    if (on === Boolean(sending.current)) return;
    if (on) {
      before.current = { groups: d.chosen, search: d.search };
      sending.current = savedIds('listings');
      setSavedOnly(true);
      d.setSearch(NO_SEARCH);
      d.apply(d.presets, NO_SEARCH);
    } else {
      const back = before.current ?? { groups: d.presets, search: NO_SEARCH };
      sending.current = undefined;
      setSavedOnly(false);
      d.setSearch(back.search);
      d.apply(back.groups, back.search);
    }
    d.toTop();
  };

  /** A search made in the Saved view: the view closes, and the filters it set aside are what the search runs with. */
  const close = (): string[][] | null => {
    if (!sending.current) return null;
    sending.current = undefined;
    setSavedOnly(false);
    return before.current?.groups ?? null;
  };

  /** How the directory runs its request again (called after each render, so it is always the latest). */
  const follow = (run: () => void) => {
    rerun.current = run;
  };

  return { savedOnly, ids: () => sending.current, show, close, follow };
}
