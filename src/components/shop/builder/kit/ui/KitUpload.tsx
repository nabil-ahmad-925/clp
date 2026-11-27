'use client';

import { useRef } from 'react';
import type { BCtx } from '../../ctx';
import { kx } from './kx';

/**
 * One uploaded file for the kit (the design's upZone and upTile): the drop box until there's a file, then the file
 * with where it goes, Replace and Remove. `field` is the choice that holds the upload's id.
 */
type Props = { c: BCtx; field: string; title: string; where: string; size: string };

export default function KitUpload({ c, field, title, where, size }: Props) {
  const file = useRef<HTMLInputElement>(null);
  const u = c.st.ups.find((x) => x.id === c.st.sel[field]);
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const up = await c.upload(f);
    if (up) c.st.set(field, up.id);
  };
  return (
    <div style={{ marginTop: 12 }}>
      {u ? (
        <div className={kx('kup')}>
          {/* eslint-disable-next-line @next/next/no-img-element -- their own upload */}
          <img src={u.src} alt="" />
          <span>
            <b>{u.file}</b>
            <small>{where}</small>
            <span className={kx('kacts')}>
              <button type="button" className={kx('lk')} disabled={c.uploading} onClick={() => file.current?.click()}>
                {c.uploading ? 'Uploading…' : 'Replace'}
              </button>
              <button type="button" className={kx('lk')} aria-label={`Remove ${u.file}`} onClick={() => c.st.set(field, '')}>
                Remove
              </button>
            </span>
          </span>
        </div>
      ) : (
        <button type="button" className={kx('upz')} disabled={c.uploading} onClick={() => file.current?.click()}>
          <b>{c.uploading ? 'Uploading…' : title}</b>
          <span>PNG, JPG, WebP or SVG · {size}</span>
        </button>
      )}
      <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={pick} />
      {c.uploadError && <p className={kx('err')}>{c.uploadError}</p>}
    </div>
  );
}
