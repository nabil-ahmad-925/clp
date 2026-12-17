/* eslint-disable @next/next/no-img-element -- the albums' covers (presigned links), shown as they are. */
import Link from 'next/link';
import type { LiveAlbum } from '@/content/albums';
import { daysUntil } from '@/content/days';
import c from './PhotoCard.module.css';
import s from './PhotosHome.module.css';

const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

/** "Sat, Oct 24" (this year), "Sat, Oct 24, 2025", or "Oct 17–18" over several days. */
export function cardDate(a: Pick<LiveAlbum, 'eventDate' | 'eventEndDate'>) {
  const d = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const thisYear = new Date().getUTCFullYear();
  const year = (iso: string) => (d(iso).getUTCFullYear() === thisYear ? {} : { year: 'numeric' as const });
  const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => d(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  if (!a.eventEndDate) return fmt(a.eventDate, { weekday: 'short', month: 'short', day: 'numeric', ...year(a.eventDate) });
  const sameMonth = a.eventDate.slice(0, 7) === a.eventEndDate.slice(0, 7);
  const end = sameMonth ? fmt(a.eventEndDate, { day: 'numeric' }) : fmt(a.eventEndDate, { month: 'short', day: 'numeric' });
  const y = d(a.eventEndDate).getUTCFullYear();
  return `${fmt(a.eventDate, { month: 'short', day: 'numeric' })}–${end}${y === thisYear ? '' : `, ${y}`}`;
}

/** An open album (anyone), or a family album (its code, or the families signed in): the design's two labels. */
const isOpen = (a: LiveAlbum) => a.access === 'public';

/** An album's card (the design's): its cover (a family album's blurred), its label and kind, name, date and place, who took the photos, and when it closes. */
export default function AlbumCard({ album, eager }: { album: LiveAlbum; eager: boolean }) {
  const open = isOpen(album);
  const src = album.cover || album.preview;
  const left = daysUntil(album.closesAt);
  return (
    <Link href={`/photos/?album=${encodeURIComponent(album.id)}`} className={s.card}>
      <span className={s.cover}>
        {src && <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} className={open ? undefined : s.blur} />}
        <span className={open ? s.tagOpen : s.tagFamily}>{open ? 'OPEN ALBUM' : 'FAMILY ALBUM'}</span>
        {album.categoryName && <span className={c.kind}>{album.categoryName.toUpperCase()}</span>}
      </span>
      <span className={s.body}>
        <span className={s.title}>{album.name}</span>
        <span className={s.line}>{[cardDate(album), album.venue || album.city].filter(Boolean).join(' · ')}</span>
        <span className={s.muted}>
          Photos by {album.by} · {plural(album.count, 'photo')}
        </span>
        {left !== undefined && (
          <span className={c.closes} data-near={left <= 3 ? 'true' : undefined}>
            ⏳ Album closes {left === 0 ? 'today' : `in ${left} day${left === 1 ? '' : 's'}`}
          </span>
        )}
      </span>
    </Link>
  );
}
