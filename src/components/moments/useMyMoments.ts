'use client';

import { useEffect, useState } from 'react';
import { fetchMyMoments, type MomentList } from '@/content/moments';

/** Typing waits this long before the search is sent. */
const DEBOUNCE_MS = 300;

/** The member's albums as the API searches and filters them (the search box, a category chip). */
export function useMyMoments(enabled: boolean) {
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [round, setRound] = useState(0);
  const key = JSON.stringify([q, category, round]);
  const [state, setState] = useState<{ key: string; data: MomentList | null; error: string }>({ key: '', data: null, error: '' });
  useEffect(() => {
    const id = setTimeout(() => setQ(typed.trim()), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [typed]);
  useEffect(() => {
    if (!enabled) return;
    let on = true;
    fetchMyMoments({ q, category }).then(
      (data) => on && setState({ key, data, error: '' }),
      (err: Error) => on && setState((s) => ({ key, data: s.data, error: err.message || 'Your albums couldn’t load. Try again.' })),
    );
    return () => {
      on = false;
    };
  }, [enabled, key, q, category]);
  return { typed, setTyped, q, category, setCategory, data: state.data, error: state.error, busy: state.key !== key, reload: () => setRound((n) => n + 1) };
}
