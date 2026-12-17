'use client';

import { useEffect, useRef } from 'react';
import type { LiveVideo } from '@/content/albums';
import { length, priceOf } from './videoText';
import v from './video.module.css';

/**
 * A video's preview (the design's): the 480p watermarked file playing, what it is, and its HD price. Buying video isn't
 * connected yet, so Add to Cart is off and says so.
 */
export default function VideoPreview({ video, onClose }: { video: LiveVideo; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className={v.mask} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={v.dialog} role="dialog" aria-modal="true" aria-labelledby="video-title">
        <div className={v.player}>
          <video src={video.preview || undefined} poster={video.thumb} controls playsInline controlsList="nodownload" disablePictureInPicture onContextMenu={(e) => e.preventDefault()} />
          <span className={v.badge}>Preview · 480p · Watermarked</span>
        </div>
        <h2 id="video-title">{video.title}</h2>
        <p className={v.meta}>
          {priceOf(video)} · {length(video.seconds)}
          {video.numbers?.length ? ` · ${video.numbers.map((n) => `#${n}`).join(' ')}` : ''}
        </p>
        <p className={v.off}>Buying videos isn’t connected yet. The HD file comes without the watermark once it is.</p>
        <div className={v.actions}>
          <button ref={close} type="button" className={v.secondary} onClick={onClose}>
            Close
          </button>
          <button type="button" className={v.primary} disabled>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
