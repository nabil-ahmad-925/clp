'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import s from './favorites.module.css';

/**
 * The favorites' toast (the design's toast and toastAct): a line at the bottom, with View (to the list it was saved to)
 * for 4.2 seconds, else 2.2. One for the page, shown by <FavToast /> (mounted once on the shop and item pages).
 */
type Toast = { msg: string; href?: string; n: number } | null;
let cur: Toast = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function favToast(msg: string, href?: string) {
  cur = { msg, href, n: (cur?.n ?? 0) + 1 };
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => ((cur = null), emit()), href ? 4200 : 2200);
  emit();
}
const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f));

export default function FavToast() {
  const t = useSyncExternalStore(
    subscribe,
    () => cur,
    () => null,
  );
  if (!t) return null;
  return (
    <div className={s.toast} role="status" aria-live="polite">
      {t.msg}
      {t.href && <Link href={t.href}>View</Link>}
    </div>
  );
}
