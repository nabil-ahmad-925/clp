'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { isStudioUser, onPartnerSession, partnerSessionSnapshot, userFromSnapshot } from '@/content/partnerSession';
import type { WsItem } from '@/content/wholesale';
import { MAX_BAG } from '@/content/wsBag';
import { changeBag, openBag, readBag } from './bagStore';
import { starterLine, startersFor } from './starterLine';

/** A partner (or teammate, or CLP) is signed in: their quote requests are on the account and priced. */
export function usePartnerSignedIn() {
  const raw = useSyncExternalStore(onPartnerSession, partnerSessionSnapshot, () => '');
  return useMemo(() => isStudioUser(userFromSnapshot(raw)), [raw]);
}

/**
 * Adds starter lines to Quote requests and opens the drawer (Quick Look's quote button, a folder's Add All to Quote).
 * `note` says what happened when nothing could be added (the list is full, or they're all in it already).
 */
export function useAddStarters() {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (make: () => ReturnType<typeof startersFor>, none: string) => {
    if (busy) return false;
    setNote('');
    if (readBag().length >= MAX_BAG) return setNote(`Quote requests hold ${MAX_BAG} items. Check out or remove some first.`), false;
    const lines = make();
    if (!lines.length) return setNote(none), false;
    setBusy(true);
    try {
      await changeBag((bag) => [...bag, ...lines]);
    } finally {
      setBusy(false);
    }
    openBag();
    return true;
  };
  return {
    note,
    busy,
    /** One item, in the color picked. */
    one: (item: WsItem, color: string) => run(() => [starterLine(item, color)], ''),
    /** Every item not in the list yet. */
    all: (items: WsItem[], folder: string) => run(() => startersFor(items, readBag(), MAX_BAG - readBag().length), `Everything in ${folder} is in your quote requests already.`),
  };
}
