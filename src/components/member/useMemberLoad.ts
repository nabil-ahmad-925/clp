'use client';

import { useEffect, useState } from 'react';

/**
 * One API read for a My Account page: its answer, the error when it failed, and Try Again. `fetcher` must be stable
 * (a module-level function, or the `deps` it reads listed).
 */
export function useMemberLoad<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    fetcher()
      .then((d) => live && setData(d))
      .catch((err: Error) => live && setError(err.message || 'Couldn’t load this page. Try again.'));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists what `fetcher` reads
  }, [tick, ...deps]);
  const retry = () => {
    setError('');
    setData(null);
    setTick((t) => t + 1);
  };
  return { data, setData, error, retry };
}
