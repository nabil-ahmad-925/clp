'use client';

import { useRef } from 'react';
import { ACCEPT, useUpload } from '../../BrandAssets';
import { cx } from '../cx';
import { addUpload, type Ctx } from '../actions';
import MyDesigns from './MyDesigns';

/**
 * Uploads & my designs (the design's d3LPUploads): upload artwork (placed on this view straight away), the uploads
 * kept for this brand, the resolution the method needs, and the designs saved for other items.
 */
/** `compact`: inside Templates (no heading, no saved designs). */
export default function Uploads({ c, compact }: { c: Ctx; compact?: boolean }) {
  const file = useRef<HTMLInputElement>(null);
  const { upload, busy, error } = useUpload(c.brand, c.ws, (a) => void addUpload(c, a));
  const M = c.data.library.methods[c.st.s.look.meth];
  const ups = c.ws.ups.filter((a) => a.kind === 'img' && a.src);
  return (
    <>
      {!compact && <h4>Uploads & my designs</h4>}
      <button type="button" className={cx('d2drop')} style={{ width: '100%', background: 'none' }} disabled={busy} onClick={() => file.current?.click()}>
        <b>{busy ? 'Uploading…' : 'Upload Artwork'}</b>
        PNG, JPG or SVG to place here. AI, EPS and PDF files are converted by our team.
      </button>
      <input ref={file} type="file" accept={ACCEPT} hidden onChange={upload} />
      {error && (
        <p className={cx('d3sm')} role="alert" style={{ color: '#C0392B' }}>
          {error}
        </p>
      )}
      {ups.length > 0 && (
        <>
          <div className={cx('d2sub')}>Your uploads</div>
          <div className={cx('d2tiles')}>
            {ups.map((a) => (
              <button key={a.id} type="button" title={a.name} aria-label={`Add ${a.name}`} onClick={() => void addUpload(c, a)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded file's own link */}
                <img src={a.src} alt="" style={{ maxWidth: '100%', maxHeight: '100%' }} />
              </button>
            ))}
          </div>
        </>
      )}
      <p className={cx('d3sm')}>
        We check resolution as you size it: {M?.rules.dpi || 300} dpi or better for {(M?.name ?? '').toLowerCase()}.
      </p>
      {!compact && <MyDesigns c={c} />}
    </>
  );
}
