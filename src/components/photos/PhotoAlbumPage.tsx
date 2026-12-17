'use client';
/* eslint-disable @next/next/no-img-element -- the album's photos (presigned links), shown as they are. */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import PhotoGate from '@/components/sections/PhotoGate';
import Pager from '@/components/ui/Pager';
import { PHOTO_PAGE_SIZES, albumsEnabled, fetchAlbum, type LiveAlbum, type PhotoPage, type PhotoShow } from '@/content/albums';
import { dollars, printFrom } from '@/content/gallery';
import AlbumHero, { PhotosHero } from './AlbumHero';
import { albumHref, photoHref } from './albumMeta';
import PhotoView from './PhotoView';
import usePhotoLogin from './usePhotoLogin';
import usePrintProducts from './usePrintProducts';
import c from './PhotoCard.module.css';
import s from './PhotoAlbumPage.module.css';
import { noSave } from './noSave';

/** The album filters the API offers (the design's All photos, Free, and its prints). */
const FILTERS: [PhotoShow, string][] = [
  ['all', 'All photos'],
  ['free', 'Free'],
  ['prints', 'Prints & Products'],
];

type State =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'error'; message: string }
  | { kind: 'locked'; album: LiveAlbum; notAdded?: boolean }
  | { kind: 'open'; album: LiveAlbum; page: PhotoPage };

/**
 * An album or one of its photos (/photos/?album=<id>[&photo=<id>], the design's album view). The album: its
 * name on black (back to every album, its line), when it closes, the filters, the family note, then its photos ("Free", or what prints start at). A photo: on the left the chosen product with the
 * photo on it, its front or its back, and the album's photos to switch; on the right its free download and the prints
 * and products (each product's options, price and Add to cart). A locked album shows its code or sign-in first.
 */
export default function PhotoAlbumPage({ id, photoId }: { id: string; photoId: string }) {
  const router = useRouter();
  const login = usePhotoLogin();
  const [show, setShow] = useState<PhotoShow>('all');
  const [limit, setLimit] = useState<number>(PHOTO_PAGE_SIZES[0]);
  const [pageNo, setPageNo] = useState(1);
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  // The products this album's photos go on (CLP's Photo products): a printable photo's "From $5" is the cheapest.
  const print = usePrintProducts(state.kind === 'open' ? state.album.partner : undefined);
  const from = print.ready && print.products.length ? Math.min(...print.products.map(printFrom)) : 0;

  // The album, at the page asked for (a photo: the page it's on, so the strip shows its neighbours).
  useEffect(() => {
    let active = true;
    if (!albumsEnabled) {
      queueMicrotask(() => active && setState({ kind: 'missing' }));
      return () => {
        active = false;
      };
    }
    fetchAlbum(id, { page: pageNo, limit, show, ...(photoId ? { at: photoId } : {}) }).then(
      (r) => {
        if (!active) return;
        if (r.status === 'missing') setState({ kind: 'missing' });
        else if (r.status === 'locked') setState({ kind: 'locked', album: r.item, notAdded: r.notAdded });
        else setState({ kind: 'open', album: r.item, page: { photos: r.photos, page: r.page, limit: r.limit, total: r.total, pages: r.pages } });
      },
      (err) => active && setState({ kind: 'error', message: err instanceof Error ? err.message : 'Could not open the album.' }),
    );
    return () => {
      active = false;
    };
    // The photo login (a family's sign-in) and an unlocked code open it: asked again.
  }, [id, photoId, pageNo, limit, show, login, attempt]);

  if (state.kind === 'loading')
    return (
      <>
        <PhotosHero />
        <div className={s.page} data-header-tone="dark" onContextMenu={noSave} onDragStart={noSave}>
          <div className={`${s.head} ${s.skeleton}`} />
        </div>
      </>
    );
  if (state.kind === 'missing' || state.kind === 'error')
    return (
      <>
        <PhotosHero />
        <div className={s.page} data-header-tone="dark" onContextMenu={noSave} onDragStart={noSave}>
          <div className={s.head}>
            <Link href="/photos/" className={s.back}>
              ← All Albums
            </Link>
            <p className={s.notice}>{state.kind === 'missing' ? 'This album isn’t available (it may have closed).' : state.message}</p>
          </div>
        </div>
      </>
    );

  const album = state.album;
  const note =
    album.access === 'family'
      ? 'Only parents and players on this team’s roster can see photos of players under 18. Ask the club if a photo of your child is missing.'
      : album.access === 'code'
        ? 'Only people with its code can open it, and its photos can’t be shared publicly.'
        : album.access === 'client'
          ? `A private gallery for ${album.clientName || 'its client'}.`
          : '';

  if (state.kind === 'locked')
    return (
      <>
        <AlbumHero album={album} />
        <div className={s.body} data-header-tone="dark" onContextMenu={noSave} onDragStart={noSave}>
          <div className={s.gate}>
            <PhotoGate kind={album.access === 'public' ? 'code' : album.access} notAdded={state.notAdded} onUnlocked={() => setAttempt((n) => n + 1)} />
          </div>
        </div>
      </>
    );

  const { page } = state;
  const photo = photoId ? page.photos.find((p) => p.id === photoId) : undefined;
  if (photoId && photo) {
    const index = page.photos.indexOf(photo);
    return (
      <>
        <PhotosHero />
        <div className={s.page} data-header-tone="dark" onContextMenu={noSave} onDragStart={noSave}>
          <PhotoView album={album} photo={photo} number={(page.page - 1) * page.limit + index + 1} photos={page.photos} />
        </div>
      </>
    );
  }

  return (
    <>
      <AlbumHero album={album} />
      <div className={s.body} data-header-tone="dark" onContextMenu={noSave} onDragStart={noSave}>
        <div className={c.chips} role="group" aria-label="Show">
          {FILTERS.map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={show === v}
              onClick={() => {
                setShow(v);
                setPageNo(1);
                if (photoId) router.replace(albumHref(id), { scroll: false });
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {note && (
          <p className={s.familyNote}>
            <strong>{album.access === 'family' ? 'Family album.' : album.access === 'code' ? 'Private album.' : 'Client gallery.'}</strong> {note}
          </p>
        )}
        <div ref={top} className={s.results}>
          {page.photos.length === 0 ? (
            <p className={s.empty}>{show === 'all' ? 'No photos in this album yet.' : 'No photos match this filter.'}</p>
          ) : (
            <>
              <div className={s.grid}>
                {page.photos.map((p, i) => (
                  <Link key={p.id} href={photoHref(album.id, p.id)} className={s.tile} aria-label={`Photo ${(page.page - 1) * page.limit + i + 1}`}>
                    <img className={p.blurred ? s.blurred : undefined} src={p.thumb} alt="" loading={i < 8 ? 'eager' : 'lazy'} />
                    {p.blurred && <span className={s.minor}>Under 18 · Blurred</span>}
                    {p.download ? <span className={s.free}>Free</span> : p.print && from ? <span className={s.from}>From {dollars(from)}</span> : null}
                  </Link>
                ))}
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
                  onPage={(n) => {
                    setPageNo(n + 1);
                    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  onPageSize={(n) => {
                    setLimit(n);
                    setPageNo(1);
                  }}
                />
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
