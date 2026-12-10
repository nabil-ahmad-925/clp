'use client';

import { useState } from 'react';

/** A button's work: busy while it runs, its error kept to show. */
export function useBusy() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      return true;
    } catch (err) {
      setError((err as Error).message || 'That didn’t go through. Reload and try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}
