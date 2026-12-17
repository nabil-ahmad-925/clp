'use client';

import { useState } from 'react';
import { canDownload } from '@/content/momentDownloads';
import type { MomentPhoto } from '@/content/moments';
import p from '../people/people.module.css';
import DownloadSheet from './DownloadSheet';
import d from './downloads.module.css';

/** Beside a photo in the viewer (the design's): its original to download when it's theirs, else that it's view only. */
export default function PhotoDownload({ albumId, photo }: { albumId: string; photo: MomentPhoto }) {
  const [asking, setAsking] = useState(false);
  if (!canDownload(photo)) return <div className={d.viewOnly}>View only. You can download the photos you added.</div>;
  return (
    <div className={d.yours}>
      <span>
        <b>You added this.</b> You can download the original.
      </span>
      <button type="button" className={`${p.primary} ${p.sm}`} onClick={() => setAsking(true)}>
        ⬇ Download Original
      </button>
      {asking && <DownloadSheet albumId={albumId} photos={[{ id: photo.id, thumb: photo.thumb }]} onClose={() => setAsking(false)} />}
    </div>
  );
}
