import ListingHero from '@/components/sections/ListingHero';
import type { LiveAlbum } from '@/content/albums';
import { daysUntil } from '@/content/days';
import { metaOf } from './albumMeta';
import s from './PhotoAlbumPage.module.css';

const BACK = { href: '/photos/', label: 'All Albums' };

/** The heading while there's no album to name (loading, gone, or a single photo's page). */
export function PhotosHero() {
  return (
    <ListingHero
      title={['Find your game photos']}
      blurb="Download your photos or put them on canvas, metal, frames, mugs and tees, printed in the USA and shipped to your door."
    />
  );
}

/**
 * An album's heading (the design's album view): its name on black, its line, back to every album, then when it closes
 * (red in its last 3 days). Pro albums hold photos only, so the notice never promises videos or bought files.
 */
export default function AlbumHero({ album }: { album: LiveAlbum }) {
  const left = daysUntil(album.closesAt);
  return (
    <>
      <ListingHero title={[album.name]} back={BACK} meta={metaOf(album)} />
      {left !== undefined && (
        <div className={s.closing} data-near={left <= 3 ? 'true' : undefined} role="note">
          <b>{left === 0 ? 'This album closes today' : `This album closes in ${left} day${left === 1 ? '' : 's'}`}</b> and every photo is deleted.
          {album.freeDownloads ? ' Download the ones you want before then.' : ''}
        </div>
      )}
    </>
  );
}
