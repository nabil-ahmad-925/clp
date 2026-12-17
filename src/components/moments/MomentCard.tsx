/* eslint-disable @next/next/no-img-element -- the album's cover (a presigned link) */
import Link from 'next/link';
import { daysLeft, inDays, momentDates, type MomentAlbum } from '@/content/moments';
import c from '../photos/PhotoCard.module.css';
import h from '../photos/PhotosHome.module.css';
import m from './site.module.css';

const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

/**
 * An album on the member's Moments home (the design's card, like the Photos cards): its cover with Members Only, its
 * kind and what's new since they last opened it; its name, dates and host, its photos, when it's deleted, and what
 * they may do in it.
 */
export default function MomentCard({ a, eager }: { a: MomentAlbum; eager: boolean }) {
  const left = daysLeft(a);
  return (
    <Link href={`/moments/?album=${encodeURIComponent(a.id)}`} className={h.card}>
      <span className={h.cover}>
        {(a.cover || a.preview) && <img src={a.cover || a.preview} alt="" loading={eager ? 'eager' : 'lazy'} />}
        {!a.cover && !a.preview && <span className={m.mono}>{a.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}</span>}
        <span className={h.tagFamily}>MEMBERS ONLY</span>
        {a.categoryName && <span className={c.kind}>{a.categoryName.toUpperCase()}</span>}
        {Boolean(a.newCount) && <span className={m.fresh}>{a.newCount} NEW</span>}
      </span>
      <span className={h.body}>
        <span className={h.title}>{a.name}</span>
        <span className={h.line}>{`${momentDates(a)} · Shared by ${a.by}`}</span>
        <span className={h.muted}>{plural(a.count, 'photo')}</span>
        {!a.closed && left !== undefined && (
          <span className={m.deletes} data-near={left <= 5 ? 'true' : undefined}>
            ⏳ Deletes {inDays(left)} · download yours before then
          </span>
        )}
        <span className={m.state}>{a.closed ? 'This album has closed' : a.canAdd ? 'Open album · adding is open' : 'Open album · view and download'}</span>
      </span>
    </Link>
  );
}
