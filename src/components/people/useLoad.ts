'use client';

import { useCallback, useEffect, useState } from 'react';

/** One API read for a people page: loaded on open, again on `reload`; `set` takes a fresher answer. */
export function useLoad<T>(fetcher: () => Promise<T>, failed = 'This couldn’t load. Try again.') {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [round, setRound] = useState(0);
  useEffect(() => {
    let on = true;
    fetcher().then(
      (d) => on && setData(d),
      (err: Error) => on && setError(err.message || failed),
    );
    return () => {
      on = false;
    };
  }, [fetcher, failed, round]);
  const reload = useCallback(() => {
    setError('');
    setRound((n) => n + 1);
  }, []);
  return { data, error, reload, set: setData };
}
