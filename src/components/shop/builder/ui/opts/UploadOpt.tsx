'use client';

import { useRef } from 'react';
import type { BCtx } from '../../ctx';
import type { Opt } from '../../types';
import { bx, px } from '../cx';

/**
 * Uploads (the design's 'upload'): the jacket's lining photos, the tent's logo file (only with Upload Image picked);
 * up to the option's number, each removable.
 */
const WORDS: Record<string, { btn: string; unit: string; hint: string; max: number }> = {
  linPh: { btn: 'Upload a Lining Photo', unit: 'photos', hint: 'Team photos, a mascot or a message. Printed on the satin lining inside the body.', max: 3 },
  logoUp: { btn: 'Upload Your Logo', unit: 'file', hint: 'Printed on all four canopy panels, the valances and any walls. Our art team checks the print file first.', max: 1 },
};

export default function UploadOpt({ c, o }: { c: BCtx; o: Opt }) {
  const file = useRef<HTMLInputElement>(null);
  const w = WORDS[o.id] ?? { btn: 'Upload a File', unit: 'files', hint: '', max: 3 };
  const L = (c.st.sel[o.id] as string[] | undefined) ?? [];
  const max = o.max || w.max;
  const p = o.vals[0]?.p ?? 0;
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const u = await c.upload(f);
    if (u) c.st.set(o.id, [...L, u.id].slice(0, max));
  };
  if (o.id === 'logoUp' && c.st.sel.logo !== 'up') return null;
  return (
    <div className={bx('og')}>
      <div className={bx('lb')}>
        {o.n}
        <small>
          {c.partner ? `${px(p)} · ` : ''}up to {max} {max === 1 ? w.unit.replace(/s$/, '') : w.unit}
        </small>
      </div>
      {L.length < max && (
        <button type="button" className={bx('upz')} disabled={c.uploading} onClick={() => file.current?.click()}>
          <b>{c.uploading ? 'Uploading…' : w.btn}</b>
          <span>PNG or JPG</span>
        </button>
      )}
      <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pick} />
      {c.uploadError && <p className={bx('err')}>{c.uploadError}</p>}
      {L.length > 0 && (
        <div className={bx('upl')}>
          {L.map((id) => {
            const u = c.st.ups.find((x) => x.id === id);
            return u ? (
              <div key={id}>
                {/* eslint-disable-next-line @next/next/no-img-element -- their own upload */}
                <img src={u.src} alt={u.file} />
                <button type="button" aria-label={`Remove ${u.file}`} onClick={() => c.st.set(o.id, L.filter((x) => x !== id))}>
                  ×
                </button>
              </div>
            ) : null;
          })}
        </div>
      )}
      {w.hint && <p className={bx('hint')}>{w.hint}</p>}
    </div>
  );
}
