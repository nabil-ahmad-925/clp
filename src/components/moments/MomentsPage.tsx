'use client';

import { useSearchParams } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import ListingHero from '@/components/sections/ListingHero';
import { useSiteUser } from '../account/useSiteUser';
import MomentAlbumView from './MomentAlbumView';
import MomentsHome from './MomentsHome';
import SignedOutCard from './SignedOutCard';
import al from './album.module.css';

const noSubscribe = () => () => {};

/**
 * /moments/ on the public site (the design's Moments front end): the member's albums, or one of them (?album=<id>);
 * ?code=<code> (a host's link or QR poster) opens that album.
 * The account is known only in the browser; signed out, an album asks to sign in and comes back to it.
 */
export default function MomentsPage() {
  const params = useSearchParams();
  const album = params.get('album');
  const code = params.get('code') ?? '';
  const user = useSiteUser();
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!ready) return <ListingHero title={['Moments']} />;
  if (!album) return <MomentsHome key={code} signedIn={Boolean(user)} startCode={code} />;
  if (!user)
    return (
      <>
        <ListingHero title={['Moments']} back={{ href: '/moments/', label: 'My Albums' }} />
        <div className={al.albumPage} data-header-tone="dark">
          <SignedOutCard next={`/moments/?album=${encodeURIComponent(album)}`} />
        </div>
      </>
    );
  return <MomentAlbumView key={album} id={album} />;
}
