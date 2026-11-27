'use client';
/* eslint-disable @next/next/no-img-element -- their own logo, shown as it is. */

import { useRef } from 'react';
import b from '../../bulk.module.css';
import sh from '../../shop.module.css';
import f from '../findIt.module.css';
import p from './project.module.css';
import type { ProjectApi } from './useProject';

/** Branding: a logo from their brand kit (a partner), an upload, or none. */
export function ProjectBranding({ x }: { x: ProjectApi }) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <>
      <div className={p.kinds} role="radiogroup" aria-label="Branding">
        {x.logos.length > 0 && (
          <button type="button" role="radio" aria-checked={x.brand.kind === 'kit'} onClick={() => x.setBrand({ kind: 'kit', logo: x.logos[0].src })}>
            From My Brand Kit
          </button>
        )}
        <button type="button" role="radio" aria-checked={x.brand.kind === 'upload'} onClick={() => (x.setBrand({ kind: 'upload', logo: '' }), file.current?.click())}>
          Upload a Logo
        </button>
        <button type="button" role="radio" aria-checked={x.brand.kind === 'none'} onClick={() => x.setBrand({ kind: 'none', logo: '' })}>
          No Logo
        </button>
      </div>
      <input ref={file} type="file" hidden accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => (e.target.files?.[0] && void x.uploadLogo(e.target.files[0]), (e.target.value = ''))} aria-label="Upload a logo" />
      {x.brand.kind === 'kit' && (
        <div className={p.logos}>
          {x.logos.map((l) => (
            <button key={l.src} type="button" aria-pressed={x.brand.logo === l.src} onClick={() => x.setBrand({ kind: 'kit', logo: l.src })} aria-label={`Use ${l.label}`}>
              <img src={l.src} alt="" />
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
      {x.brand.kind === 'upload' && (
        <span className={f.photoRow}>
          {x.brand.logo && <img src={x.brand.logo} alt="Your logo" className={f.photo} />}
          <button type="button" className={f.photoBtn} disabled={x.uploading} onClick={() => file.current?.click()}>
            {x.uploading ? 'Uploading…' : x.brand.logo ? 'Change Logo' : 'Choose a Logo'}
          </button>
        </span>
      )}
      {x.bad?.brand && <span className={b.error}>{x.bad.brand}</span>}
    </>
  );
}

/** The NDA (optional, for inventions): CLP's own text e-signed here (their name, ticked), or CLP sends theirs. */
export function ProjectNda({ x }: { x: ProjectApi }) {
  return (
    <>
      <label className={p.tick}>
        <input type="checkbox" checked={x.ndaWanted} onChange={(e) => x.setNdaWanted(e.target.checked)} />
        <span>
          <b>I need an NDA before my idea goes to makers</b>
          <small>For inventions and anything confidential. Nothing goes to makers until it’s signed.</small>
        </span>
      </label>
      {x.ndaWanted &&
        (!x.nda ? (
          <span className={sh.skeleton} style={{ display: 'block', height: 120, borderRadius: 8 }} aria-busy="true" aria-label="Loading CLP’s NDA" />
        ) : x.nda.text ? (
          <div className={p.nda}>
            <div className={p.ndaText} tabIndex={0} aria-label="CLP’s NDA">
              {x.nda.text}
            </div>
            <label className={b.field}>
              Type your full name to sign
              <input value={x.ndaName} maxLength={80} aria-invalid={Boolean(x.bad?.nda) && x.ndaName.trim().length < 2} onChange={(e) => x.setNdaName(e.target.value)} placeholder="Your full name" />
            </label>
            <label className={p.tick}>
              <input type="checkbox" checked={x.ndaAgreed} onChange={(e) => x.setNdaAgreed(e.target.checked)} />
              <span>I have read CLP’s NDA and agree to it. Typing my name is my signature.</span>
            </label>
          </div>
        ) : (
          <p className={f.note}>CLP sends you its NDA to sign before anything goes to makers.</p>
        ))}
    </>
  );
}
