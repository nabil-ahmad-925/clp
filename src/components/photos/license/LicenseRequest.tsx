'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchMyLicense, type MyLicense } from '@/content/licenses';
import { useSiteUser } from '../../account/useSiteUser';
import r from '../removal.module.css';
import LicenseForm from './LicenseForm';
import LicenseStatus from './LicenseStatus';
import l from './license.module.css';

type Mine = { item: MyLicense | null; can: boolean };

/**
 * License This Photo (the design's Licensing, from the buyer's side): under a public album's photo, media or a brand
 * signed in asks the photographer to use it, or sees where their request stands. Signed out, it asks them to sign in.
 */
export default function LicenseRequest({ albumId, photoId }: { albumId: string; photoId: string }) {
  const user = useSiteUser();
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<Mine | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const signedIn = Boolean(user);
  useEffect(() => {
    if (!open || !signedIn) return;
    let live = true;
    fetchMyLicense(albumId, photoId).then(
      (m) => live && setMine(m),
      (err: unknown) => live && setError(err instanceof Error ? err.message : 'That didn’t load. Try again.'),
    );
    return () => {
      live = false;
    };
  }, [open, signedIn, albumId, photoId, attempt]);
  if (!open)
    return (
      <button type="button" className={l.open} onClick={() => setOpen(true)}>
        Media or Brand? License This Photo →
      </button>
    );
  if (!user) {
    const here = typeof window === 'undefined' ? '/photos/' : `${window.location.pathname}${window.location.search}`;
    return (
      <p className={r.box}>
        Sign in to ask the photographer to license this photo.{' '}
        <Link href={`/sign-in/?next=${encodeURIComponent(here)}`} className={r.signIn}>
          Sign In
        </Link>
      </p>
    );
  }
  if (error)
    return (
      <p className={r.box} role="alert">
        {error}{' '}
        <button
          type="button"
          className={r.link}
          onClick={() => {
            setError('');
            setAttempt((n) => n + 1);
          }}
        >
          Try Again
        </button>
      </p>
    );
  if (!mine)
    return (
      <div className={r.box} aria-busy="true" aria-label="Loading">
        <span className={l.bone} />
        <span className={l.bone} />
      </div>
    );
  const item = mine.item;
  if (item && item.status !== 'declined') return <LicenseStatus item={item} onChange={(next) => setMine({ ...mine, item: next })} />;
  if (!mine.can)
    return (
      <p className={r.box}>
        This photo can’t be licensed here. Licensing is for photos in a photographer’s public galleries.{' '}
        <Link href="/content-creation-licensing/" className={r.signIn}>
          How Licensing Works
        </Link>
      </p>
    );
  return (
    <>
      {item && <p className={l.more}>Your last request for this photo was declined. You can send a new one.</p>}
      <LicenseForm albumId={albumId} photoId={photoId} onSent={(next) => setMine({ ...mine, item: next })} onCancel={() => setOpen(false)} />
    </>
  );
}
