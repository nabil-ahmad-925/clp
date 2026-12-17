'use client';
/* eslint-disable @next/next/no-img-element -- a video's poster (a presigned link), shown as it is. */

import { useState } from 'react';
import type { LiveVideo } from '@/content/albums';
import VideoPreview from './VideoPreview';
import { length, priceOf } from './videoText';
import v from './video.module.css';


/**
 * An album's videos (the design's Videos tab): clips, the full game and highlight reels as tiles (poster, play,
 * length, what happens in it and its price); a tile opens its 480p watermarked preview. None yet: says so.
 */
export default function AlbumVideos({ videos, by }: { videos: LiveVideo[]; by: string }) {
  const [open, setOpen] = useState<LiveVideo | null>(null);
  if (!videos.length) return <p className={v.empty}>No videos in this album yet. When {by || 'the photographer'} adds clips or the full game, they show here.</p>;
  return (
    <>
      <div className={v.grid}>
        {videos.map((x) => (
          <button key={x.id} type="button" className={v.tile} onClick={() => setOpen(x)} aria-label={`Play ${x.title}`}>
            <span className={v.poster}>
              <img src={x.thumb} alt="" loading="lazy" />
              <span className={v.play} aria-hidden>
                ▶
              </span>
              <span className={v.length}>{length(x.seconds)}</span>
            </span>
            <strong className={v.title}>{x.title}</strong>
            <span className={v.price}>{priceOf(x)}</span>
          </button>
        ))}
      </div>
      {open && <VideoPreview video={open} onClose={() => setOpen(null)} />}
    </>
  );
}
