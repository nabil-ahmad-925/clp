'use client';

import { useEffect, useState } from 'react';
import { fetchMoment, type MomentPage, type MomentPerson, type MomentShow } from '@/content/moments';

export const MOMENT_PAGE = 48;

/** One album and a page of its photos; a new page or filter keeps the last one on screen until it arrives. */
export function useMoment(id: string) {
  const [query, setQuery] = useState<{ page: number; show: MomentShow; person?: string }>({ page: 1, show: 'all' });
  const [round, setRound] = useState(0);
  const [state, setState] = useState<{ key: string; data: MomentPage | null; error: string }>({ key: '', data: null, error: '' });
  const key = `${id}|${query.page}|${query.show}|${query.person ?? ''}|${round}`;
  useEffect(() => {
    let on = true;
    fetchMoment(id, { ...query, limit: MOMENT_PAGE }).then(
      (data) => on && setState({ key, data, error: '' }),
      (err: Error) => on && setState((s) => ({ key, data: s.data, error: err.message || 'This album couldn’t load. Try again.' })),
    );
    return () => {
      on = false;
    };
  }, [id, key, query]);
  return {
    data: state.data,
    error: state.error,
    busy: state.key !== key,
    query,
    setPage: (page: number) => setQuery((q) => ({ ...q, page })),
    /** A filter; `person` with "with" (one of their people). */
    setShow: (show: MomentShow, person?: string) => setQuery({ page: 1, show, ...(show === 'with' ? { person } : {}) }),
    reload: () => setRound((n) => n + 1),
    /** A photo as an action answered it (a reaction, a comment, hidden, tagged: with their people's new counts). */
    replacePhoto: (photo: MomentPage['photos'][number], people?: MomentPerson[]) =>
      setState((s) => (s.data ? { ...s, data: { ...s.data, photos: s.data.photos.map((x) => (x.id === photo.id ? photo : x)), ...(people ? { people } : {}) } } : s)),
  };
}
