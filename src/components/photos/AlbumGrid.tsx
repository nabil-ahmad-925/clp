'use client';
/* eslint-disable @next/next/no-img-element -- the album's photos (presigned links), shown as they are. */

import Link from 'next/link';
import { forwardRef } from 'react';
import Pager from '@/components/ui/Pager';
import { PHOTO_PAGE_SIZES, type LiveAlbum, type PhotoPage } from '@/content/albums';
import { dollars } from '@/content/gallery';
import { photoHref } from './albumMeta';
import g from './AlbumGrid.module.css';
import s from './PhotoAlbumPage.module.css';

type Props = {
  album: LiveAlbum;
  page: PhotoPage;
  limit: number;
  /** What prints start at (0: none shown). */
  from: number;
  empty: string;
  /** HD picks (the design's + on a photo): which are picked, and picking one. None: no + on the tiles. */
  picked?: ReadonlySet<string>;
  onPick?: (photoId: string) => void;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
};

/**
 * An album's photos in a grid (one page of them) with the pages under it: each tile opens the photo; it shows "Free" or
 * what prints start at, the jersey numbers tagged on it, and (when HD can be picked) its + to pick it.
 */
const AlbumGrid = forwardRef<HTMLDivElement, Props>(function AlbumGrid({ album, page, limit, from, empty, picked, onPick, onPage, onPageSize }, ref) {
  return (
    <div ref={ref} className={s.results}>
      {page.photos.length === 0 ? (
        <p className={s.empty}>{empty}</p>
      ) : (
        <>
          <div className={s.grid}>
            {page.photos.map((p, i) => {
              const n = (page.page - 1) * page.limit + i + 1;
              const pickable = onPick && !p.download && !p.blurred;
              const on = Boolean(picked?.has(p.id));
              return (
                <div key={p.id} className={g.tileWrap} data-picked={on || undefined}>
                  <Link href={photoHref(album.id, p.id)} className={s.tile} aria-label={`Photo ${n}`}>
                    <img className={p.blurred ? s.blurred : undefined} src={p.thumb} alt="" loading={i < 8 ? 'eager' : 'lazy'} />
                    {p.blurred && <span className={s.minor}>Under 18 · Blurred</span>}
                    {p.download ? <span className={s.free}>Free</span> : p.print && from ? <span className={s.from}>From {dollars(from)}</span> : null}
                    {p.numbers?.length ? <span className={g.numbers}>{p.numbers.map((x) => `#${x}`).join(' ')}</span> : null}
                  </Link>
                  {pickable && (
                    <button type="button" className={g.pick} aria-pressed={on} aria-label={`${on ? 'Unpick' : 'Pick'} photo ${n} in HD`} onClick={() => onPick(p.id)}>
                      {on ? '✓' : '+'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {page.total > PHOTO_PAGE_SIZES[0] && (
            <Pager
              className={s.pager}
              page={page.page - 1}
              pageCount={page.pages}
              total={page.total}
              shown={page.photos.length}
              pageSize={limit}
              sizes={PHOTO_PAGE_SIZES}
              onPage={(n) => onPage(n + 1)}
              onPageSize={onPageSize}
            />
          )}
        </>
      )}
    </div>
  );
});

export default AlbumGrid;
