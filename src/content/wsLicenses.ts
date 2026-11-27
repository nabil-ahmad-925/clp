import type { Licensed } from '@/components/shop/studio/engine/types';
import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * Licensed art for the signed-in account (clp-api shared/licenses-routes.mjs GET /my/licensed-art): what CLP's licenses
 * let them use, with the invite codes they entered in this browser (kept here, cleared on sign-out; storage may be
 * blocked, then the codes last for the visit).
 */
const KEY = 'clp-license-codes';
const EVENT = 'clp-license-codes';
const NONE: string[] = [];
let codes: string[] | null = null;
const read = () => {
  if (codes) return codes;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    codes = Array.isArray(v) ? v.filter((c) => typeof c === 'string').slice(0, 20) : [];
  } catch {
    codes = [];
  }
  return codes;
};
const write = (next: string[]) => {
  codes = next;
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    // Blocked storage: kept for this visit.
  }
  window.dispatchEvent(new Event(EVENT));
};
export const licenseCodes = () => (typeof window === 'undefined' ? NONE : read());
export const serverCodes = () => NONE;
export const onLicenseCodes = (fn: () => void) => (window.addEventListener(EVENT, fn), () => window.removeEventListener(EVENT, fn));
export const codeOk = (c: string) => /^[A-Z0-9-]{4,30}$/.test(c.trim().toUpperCase());
export const addLicenseCode = (c: string) => write([...new Set([...read(), c.trim().toUpperCase()])].slice(-20));
export const forgetLicenseCodes = () => write([]);
export const myLicensedArt = (list: string[]) => partnerCall<{ items: Licensed[] }>(mfg(`/my/licensed-art${list.length ? `?codes=${encodeURIComponent(list.join(','))}` : ''}`)).then((r) => r.items);
