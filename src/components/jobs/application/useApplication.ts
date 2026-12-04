'use client';

import { useCallback, useEffect, useState } from 'react';
import { getApplication, type Application } from '@/content/jobApplication';

/**
 * The candidate's application for this conversation (null while it loads), read again with `version` (after a new
 * message arrives) and replaced by what an action answers. `failed`: it couldn't be read (the card stays hidden).
 */
export function useApplication(id: string, t: string, version: number) {
  const [app, setApp] = useState<Application | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    getApplication(id, t).then(
      (a) => live && (setApp(a), setFailed(false)),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [id, t, version]);
  const replace = useCallback((a: Application) => setApp(a), []);
  return { app, failed, replace };
}
