'use client';

import { useState } from 'react';
import ListingHero from '@/components/sections/ListingHero';
import { byDay, daysLeft, inDays, momentDates, type MomentPage } from '@/content/moments';
import AddPhotos from './AddPhotos';
import { About, HostBrand, Waiting } from './AlbumAbout';
import DownloadSheet from './DownloadSheet';
import PhotoTile from './PhotoTile';
import PhotoViewer from './PhotoViewer';
import al from './album.module.css';
import c from '../photos/PhotoCard.module.css';
import m from './site.module.css';
import { useMoment } from './useMoment';

const BACK = { href: '/moments/', label: 'My Albums' };

/**
 * One Moments album on the public site (the design's album view): the black heading with the album, when it's
 * deleted, then its photos by day a page at a time (All or Print-Ready; theirs to pick and download), the member's own
 * still waiting for the host, and beside them what the album is and what they may do.
 */
export default function MomentAlbumView({ id }: { id: string }) {
  const { data, error, busy, query, setPage, setShow, reload, replacePhoto } = useMoment(id);
  const [viewing, setViewing] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const pick = (photoId: string) => setPicked((x) => (x.includes(photoId) ? x.filter((y) => y !== photoId) : [...x, photoId]));
  if (!data)
    return (
      <>
        <ListingHero title={['Moments']} back={BACK} />
        <div className={al.albumPage} data-header-tone="dark">
          {error ? (
            <p className={al.problem} role="alert">
              {error}{' '}
              <button type="button" className={m.retry} onClick={reload}>
                Try Again
              </button>
            </p>
          ) : (
            <div className={al.skeletonGrid} aria-busy="true" aria-label="Loading the album">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
          )}
        </div>
      </>
    );
  const a = data.item;
  const left = daysLeft(a);
  const meta = [a.categoryName, momentDates(a), `${a.members.toLocaleString('en-US')} member${a.members === 1 ? '' : 's'}`, `shared by ${a.by}`].filter(Boolean).join(' · ');
  return (
    <>
      <ListingHero title={[a.name]} back={BACK} meta={meta} extra={a.host && <HostBrand host={a.host} />} />
      {!a.closed && left !== undefined && (
        <div className={al.banner} data-near={left <= 5 ? 'true' : undefined} role="note">
          <b>{`This album and all its photos are deleted ${inDays(left)}`}</b> ({a.keepDays} days after the event). Download the ones you added before then.
        </div>
      )}
      <div className={al.albumPage} data-header-tone="dark">
        <div className={al.layout}>
          <div className={al.mainCol}>
            <div className={al.toolbar}>
              <div className={`${c.chips} ${al.toolbarChips}`} role="group" aria-label="Show">
                {(a.prints ? (['all', 'prints'] as const) : (['all'] as const)).map((show) => (
                  <button key={show} type="button" aria-pressed={query.show === show} onClick={() => setShow(show)}>
                    {show === 'all' ? 'All' : 'Print-Ready'}
                  </button>
                ))}
              </div>
              <span className={al.spacer} />
              {picked.length > 0 && (
                <>
                  <button type="button" className={m.light} onClick={() => setPicked([])}>
                    Clear
                  </button>
                  <button type="button" className={m.gold} onClick={() => setDownloading(true)}>
                    ⬇ Download {picked.length}
                  </button>
                </>
              )}
              {a.canAdd && (
                <button type="button" className={m.dark} onClick={() => setAdding(true)}>
                  + Add to This Album
                </button>
              )}
            </div>
            {data.mine.waitingTotal > 0 && <Waiting data={data} />}
            {error && <p className={al.problem} role="alert">{error}</p>}
            <Days data={data} busy={busy} picked={picked} onOpen={setViewing} onPick={pick} empty={a.closed ? 'This album has closed.' : query.show === 'prints' ? 'No print-ready photos yet.' : 'No photos here yet.'} />
            {data.pages > 1 && (
              <div className={al.pages}>
                <button type="button" className={m.light} disabled={busy || data.page <= 1} onClick={() => setPage(data.page - 1)}>
                  Previous
                </button>
                <span>
                  Page {data.page} of {data.pages} · {data.total.toLocaleString()} photos
                </span>
                <button type="button" className={m.light} disabled={busy || data.page >= data.pages} onClick={() => setPage(data.page + 1)}>
                  Next
                </button>
              </div>
            )}
          </div>
          <About data={data} />
        </div>
      </div>
      {viewing !== null && data.photos[viewing] && (
        <PhotoViewer albumId={a.id} photos={data.photos} index={viewing} album={a.name} onIndex={setViewing} onPhoto={replacePhoto} onReported={() => (setViewing(null), reload())} onClose={() => setViewing(null)} />
      )}
      {downloading && <DownloadSheet albumId={a.id} photos={picked.map((pid) => ({ id: pid }))} onClose={() => setDownloading(false)} onDone={() => setPicked([])} />}
      {adding && <AddPhotos album={a} onClose={() => setAdding(false)} onDone={reload} />}
    </>
  );
}

/** The page's photos by the day they were taken (the design's "Saturday, Oct 24 · 12"). */
function Days({ data, busy, picked, onOpen, onPick, empty }: { data: MomentPage; busy: boolean; picked: string[]; onOpen: (i: number) => void; onPick: (id: string) => void; empty: string }) {
  if (!data.photos.length) return <p className={al.problem}>{empty}</p>;
  return (
    <div aria-busy={busy}>
      {byDay(data.photos).map((g) => (
        <section key={g.label} className={al.day} aria-label={g.label}>
          <h2>
            {g.label} <span>{g.items.length}</span>
          </h2>
          <div className={al.photos}>
            {g.items.map(({ photo, index }) => (
              <PhotoTile key={photo.id} photo={photo} n={index + 1} picked={picked.includes(photo.id)} mark={data.item.me} onOpen={() => onOpen(index)} onPick={() => onPick(photo.id)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
