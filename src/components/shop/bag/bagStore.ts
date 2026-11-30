'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { PartnerApiError } from '@/content/partnerPages';
import { MAX_BAG, getMyBag, mergeBags, saveMyBag, type BagLine } from '@/content/wsBag';

/**
 * Quote requests not sent yet, in this browser, and the account's copy while a partner is signed in
 * (content/wsBag.ts). One store: every screen showing them updates together. A partner's change is saved over the
 * version read; another tab's newer list (409) is read again and takes its place. Signing out empties this browser's.
 */
const KEY = 'clp-wholesale-bag';
const EVENT = 'clp-wholesale-bag-change';

// Storage blocked: the list lives in this page (memory) and the screens read it from there.
let memory: string | null = null;
const read = () => {
  if (memory !== null) return memory;
  try {
    return localStorage.getItem(KEY) ?? '[]';
  } catch {
    return '[]';
  }
};
const parse = (raw: string): BagLine[] => {
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? (v as BagLine[]) : [];
  } catch {
    return [];
  }
};
const write = (bag: BagLine[]) => {
  const raw = JSON.stringify(bag.slice(0, MAX_BAG));
  try {
    localStorage.setItem(KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  window.dispatchEvent(new Event(EVENT));
};
const subscribe = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('storage', fn);
  };
};
export const readBag = () => parse(read());

/** The account's version (-1: a guest or member, or the account list couldn't be read: nothing is saved there). */
let version = -1;
let lastError = '';
const ERR_EVENT = 'clp-wholesale-bag-error';
const setError = (m: string) => {
  lastError = m;
  window.dispatchEvent(new Event(ERR_EVENT));
};

async function toAccount(next: BagLine[]) {
  if (version < 0) return;
  try {
    const r = await saveMyBag(next, version);
    version = r.version;
    setError('');
  } catch (err) {
    if (err instanceof PartnerApiError && err.status === 409) return void (await loadBag());
    setError(err instanceof Error ? err.message : 'Could not save your quote requests.');
  }
}

/** Changes the list (here, and on the account when a partner is signed in). Saved before it resolves. */
export async function changeBag(fn: (bag: BagLine[]) => BagLine[]) {
  const next = fn(readBag()).slice(0, MAX_BAG);
  write(next);
  await toAccount(next);
  return next;
}

/** A partner signing in: the guest's lines join the account's. A member (403) keeps this browser's. */
export async function joinBag() {
  try {
    const account = await getMyBag();
    version = account.version;
    const merged = mergeBags(account.lines, readBag());
    write(merged);
    if (merged.length !== account.lines.length) await toAccount(merged);
  } catch {
    version = -1;
  }
}
/** Signed in already: the account's list (maybe changed on another device) replaces this browser's copy. */
export async function loadBag() {
  try {
    const account = await getMyBag();
    version = account.version;
    write(account.lines);
  } catch {
    version = -1;
  }
}
/** Signed out: this browser starts empty (the account keeps its own). */
export function forgetBag() {
  version = -1;
  memory = null;
  write([]);
}

export function useBag() {
  const raw = useSyncExternalStore(subscribe, read, () => '[]');
  return useMemo(() => parse(raw), [raw]);
}
/** The last account save that failed ('' when fine). */
export function useBagError() {
  return useSyncExternalStore(
    (fn) => {
      window.addEventListener(ERR_EVENT, fn);
      return () => window.removeEventListener(ERR_EVENT, fn);
    },
    () => lastError,
    () => '',
  );
}

const OPEN = 'clp-wholesale-bag-open';
/** Opens the drawer (wherever Wholesale shows it). */
export const openBag = () => window.dispatchEvent(new Event(OPEN));
export function onOpenBag(fn: () => void) {
  window.addEventListener(OPEN, fn);
  return () => window.removeEventListener(OPEN, fn);
}
