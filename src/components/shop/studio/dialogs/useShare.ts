'use client';

import { useCallback, useEffect, useState } from 'react';
import { changeShare, getShare, type Share, type ShareAction } from '@/content/wsShare';

/**
 * The Share dialog's data: the design's share (made with its link on first open, clp-api shared/design-shares.mjs) and
 * each change, applied on the server and shown as it answers. On opening, the views' pictures go up for the shared page. `designId` waits for the design's first save.
 */
export function useShare(designId: string, toast: (m: string) => void, pictures?: () => Promise<{ view: string; url: string }[]>) {
  const [share, setShare] = useState<Share | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    if (!designId) return;
    getShare(designId).then(
      (x) => (setShare(x), setError('')),
      (e: Error) => setError(e.message || 'Could not load sharing. Try again.'),
    );
  }, [designId]);
  useEffect(load, [load]);
  // The views as they are now, for the shared page (the saved draft keeps no pictures of its own). Quietly: a failed
  // upload leaves the last ones.
  const loaded = Boolean(share);
  useEffect(() => {
    if (!loaded || !designId || !pictures) return;
    let live = true;
    pictures()
      .then((mockups) => (live && mockups.length ? changeShare(designId, { action: 'pictures', mockups }) : null))
      .then((r) => live && r && setShare(r.share))
      .catch(() => {});
    return () => {
      live = false;
    };
    // Once per opening of the dialog.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, designId]);
  const act = async (a: ShareAction, done?: string) => {
    if (!designId) return false;
    setBusy(true);
    try {
      const r = await changeShare(designId, a);
      setShare(r.share);
      if (a.action === 'invite') toast(r.mailed ? `Invite sent to ${a.email}` : `${a.email} added. The email couldn’t be sent, so copy the link to them.`);
      else if (done) toast(done);
      return true;
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save that. Try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { share, error, busy, act, retry: load };
}
