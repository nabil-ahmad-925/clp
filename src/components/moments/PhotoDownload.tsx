'use client';

import { useState } from 'react';
import { canDownload } from '@/content/momentDownloads';
import type { MomentPerson, MomentPhoto } from '@/content/moments';
import p from '../people/people.module.css';
import DownloadSheet from './DownloadSheet';
import d from './downloads.module.css';

/** "You", or the tagged kids' names: "Maya", "Maya and Leo". */
const tagged = (photo: MomentPhoto, people: MomentPerson[]) => {
  const names = people.filter((x) => photo.tags.includes(x.person)).map((x) => (x.person === 'me' ? 'yourself' : x.name));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : (names[0] ?? 'your family');
};

/** Beside a photo in the viewer (the design's): its original to download when it's theirs, else that it's view only. */
export default function PhotoDownload({ albumId, photo, people }: { albumId: string; photo: MomentPhoto; people: MomentPerson[] }) {
  const [asking, setAsking] = useState(false);
  if (!canDownload(photo)) return <div className={d.viewOnly}>View only. Tag yourself or your kids in it below to download the original.</div>;
  return (
    <div className={d.yours}>
      <span>
        <b>{photo.addedByMe ? 'You added this.' : `You tagged ${tagged(photo, people)} in this.`}</b> You can download the original.
      </span>
      <button type="button" className={`${p.primary} ${p.sm}`} onClick={() => setAsking(true)}>
        ⬇ Download Original
      </button>
      {asking && <DownloadSheet albumId={albumId} photos={[{ id: photo.id, thumb: photo.thumb }]} onClose={() => setAsking(false)} />}
    </div>
  );
}
