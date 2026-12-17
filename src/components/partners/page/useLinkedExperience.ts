import { useEffect, useRef } from 'react';
import { fetchListing } from '@/content/listings';
import type { Experience } from './experiences';

/** The experience a shared link names: ?p=<partner>&open=<category>-<listing id> (the dashboard's Share and Invite). */
const linked = () => {
  const m = /^(\d{1,4})-([\w-]{1,80})$/.exec(new URLSearchParams(window.location.search).get('open') ?? '');
  return m ? { widgetId: m[1]!, id: m[2]! } : null;
};

/**
 * Opens it once, when the page is ready. One the partner keeps off their page is read by its link; one that's gone or
 * no longer published leaves the page as it is.
 */
export function useLinkedExperience(experiences: Experience[], owner: string, open: (l: Experience) => void) {
  const done = useRef(false);
  const opener = useRef(open);
  useEffect(() => {
    opener.current = open;
  });
  useEffect(() => {
    const want = linked();
    if (!want || done.current) return;
    done.current = true;
    const here = experiences.find((l) => l.id === want.id && String(l.widgetId) === want.widgetId);
    if (here) opener.current(here);
    else
      fetchListing(want.widgetId, want.id).then(
        (l) => l.partner?.slug === owner && opener.current(l as Experience),
        () => {},
      );
  }, [experiences, owner]);
}
