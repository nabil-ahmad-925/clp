'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import PhotoGate from '@/components/sections/PhotoGate';
import { PHOTO_PAGE_SIZES, albumsEnabled, fetchAlbum, type LiveAlbum, type PhotoPage, type PhotoShow } from '@/content/albums';
import { printFrom } from '@/content/gallery';
import AlbumGrid from './AlbumGrid';
import AlbumHero, { PhotosHero } from './AlbumHero';
import AlbumTools, { type FindMode } from './AlbumTools';
import { albumHref } from './albumMeta';
import { togglePick, useHdPicks } from './buy/hdPicks';
import PickBar from './buy/PickBar';
import f from './find/find.module.css';
import PhoneFind from './find/PhoneFind';
import PhotoView from './PhotoView';
import AlbumVideos from './video/AlbumVideos';
import usePhotoLogin from './usePhotoLogin';
import usePrintProducts from './usePrintProducts';
import s from './PhotoAlbumPage.module.css';
import { noSave } from './noSave';

type State =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'error'; message: string }
  | { kind: 'locked'; album: LiveAlbum; notAdded?: boolean }
  | { kind: 'open'; album: LiveAlbum; page: PhotoPage; number: string };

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
  // The design's ways to find yourself: browsing, a selfie, a jersey number (searched by the API), or the videos.
  const [mode, setMode] = useState<FindMode>('browse');
  const [number, setNumber] = useState('');
  const picks = useHdPicks(id);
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
    fetchAlbum(id, { page: pageNo, limit, show, ...(photoId ? { at: photoId } : {}), ...(number ? { number } : {}) }).then(
      (r) => {
        if (!active) return;
        if (r.status === 'missing') setState({ kind: 'missing' });
        else if (r.status === 'locked') setState({ kind: 'locked', album: r.item, notAdded: r.notAdded });
        else setState({ kind: 'open', album: r.item, page: { photos: r.photos, page: r.page, limit: r.limit, total: r.total, pages: r.pages, untagged: r.untagged }, number });
      },
      (err) => active && setState({ kind: 'error', message: err instanceof Error ? err.message : 'Could not open the album.' }),
    );
    return () => {
      active = false;
    };
    // The photo login (a family's sign-in) and an unlocked code open it: asked again.
  }, [id, photoId, pageNo, limit, show, number, login, attempt]);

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

  const onShow = (v: PhotoShow) => {
    setShow(v);
    setMode('browse');
    setNumber('');
    setPageNo(1);
    if (photoId) router.replace(albumHref(id), { scroll: false });
  };
  const onMode = (m: FindMode) => {
    setMode(m);
    if (m !== 'jersey') setNumber('');
    setPageNo(1);
  };
  const searched = mode === 'jersey' && number !== '';
  // The page on screen answers this number (not the last search, still showing while the new one loads).
  const answered = state.number === number;
  // Every photo one number search found is picked: All My Photos can price them.
  const allOfSearch = searched && picks.length === page.total && page.photos.every((p) => picks.includes(p.id));
  const empty = searched ? `No photos are tagged #${number} yet.` : show === 'all' ? 'No photos in this album yet.' : 'No photos match this filter.';

  return (
    <>
      <AlbumHero album={album} />
      <div className={s.body} data-header-tone="dark" onContextMenu={noSave} onDragStart={noSave}>
        {mode === 'browse' && <PhoneFind onMode={onMode} />}
        <AlbumTools show={show} mode={mode} number={number} family={album.access === 'family'} onShow={onShow} onMode={onMode} onNumber={(n) => {
            setNumber(n);
            setPageNo(1);
          }} />
        {note && (
          <p className={s.familyNote}>
            <strong>{album.access === 'family' ? 'Family album.' : album.access === 'code' ? 'Private album.' : 'Client gallery.'}</strong> {note}
          </p>
        )}
        {searched && (
          <p className={f.found} role="status">
            {answered ? (
              <>
                <strong>
                  {page.total} {page.total === 1 ? 'photo' : 'photos'} with #{number}
                </strong>
                {page.untagged ? ` · ${page.untagged} not tagged yet, so more may join later` : ''}
              </>
            ) : (
              <strong>Looking for #{number}…</strong>
            )}
            <button type="button" className={f.clear} onClick={() => setNumber('')}>
              Clear
            </button>
          </p>
        )}
        {mode === 'videos' ? (
          <div className={s.results}>
            <AlbumVideos videos={album.videos ?? []} by={album.by} />
          </div>
        ) : mode !== 'selfie' ? (
          <AlbumGrid
            ref={top}
            album={album}
            page={page}
            limit={limit}
            from={from}
            empty={empty}
            picked={album.hd ? new Set(picks) : undefined}
            onPick={album.hd ? (photoId) => togglePick(id, photoId) : undefined}
            onPage={(n) => {
              setPageNo(n);
              top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onPageSize={(n) => {
              setLimit(n);
              setPageNo(1);
            }}
          />
        ) : null}
        {album.hd && <PickBar albumId={id} albumName={album.name} picks={picks} prices={album.hd} allOfSearch={allOfSearch} />}
      </div>
    </>
  );
}
