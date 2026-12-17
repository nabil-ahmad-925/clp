import type { LiveAlbum } from '@/content/albums';

/** An album's and a photo's links on /photos/. */
export const albumHref = (id: string) => `/photos/?album=${encodeURIComponent(id)}`;
export const photoHref = (id: string, photo: string) => `${albumHref(id)}&photo=${encodeURIComponent(photo)}`;

export const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

/** "Wed, Oct 7" (this year), or "Oct 17–18". */
export function when(a: Pick<LiveAlbum, 'eventDate' | 'eventEndDate'>) {
  const d = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => d(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  const year = (iso: string) => (d(iso).getUTCFullYear() === new Date().getUTCFullYear() ? {} : { year: 'numeric' as const });
  if (!a.eventEndDate) return fmt(a.eventDate, { weekday: 'short', month: 'short', day: 'numeric', ...year(a.eventDate) });
  const same = a.eventDate.slice(0, 7) === a.eventEndDate.slice(0, 7);
  return `${fmt(a.eventDate, { month: 'short', day: 'numeric' })}–${fmt(a.eventEndDate, same ? { day: 'numeric' } : { month: 'short', day: 'numeric' })}`;
}

/** The album's line under its name (the design's "Pickup game · Wed, Oct 7 · The Crossing · Photos by …"). */
export const metaOf = (a: LiveAlbum) =>
  [a.categoryName, when(a), a.venue || a.city, `Photos by ${a.by}`, plural(a.count, 'photo')].filter(Boolean).join(' · ');
