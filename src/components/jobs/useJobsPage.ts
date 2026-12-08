'use client';

import { useEffect, useState } from 'react';
import { fetchJobsPage, type JobsPage, type JobsQuery } from '@/content/jobs';

/**
 * One page of the board from the API (search, filters, sort and paging done there). The last page stays on screen while
 * the next loads (no blank board); `data` is null only before the first answer. A newer request wins over an older one.
 */
export function useJobsPage(query: JobsQuery) {
  const key = JSON.stringify(query);
  const [state, setState] = useState<{ key: string; data: JobsPage | null; error: string }>({ key: '', data: null, error: '' });
  useEffect(() => {
    let active = true;
    fetchJobsPage(JSON.parse(key) as JobsQuery).then(
      (data) => active && setState({ key, data, error: '' }),
      (err) => active && setState((s) => ({ key, data: s.data, error: err instanceof Error ? err.message : 'Could not load the jobs.' })),
    );
    return () => {
      active = false;
    };
  }, [key]);
  return { data: state.data, error: state.error, loading: state.key !== key };
}
