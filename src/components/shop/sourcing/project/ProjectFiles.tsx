'use client';

import { useState, type ChangeEvent } from 'react';
import type { ProjectFileIn } from '@/content/projectNda';
import b from '../../bulk.module.css';
import f from '../findIt.module.css';
import p from './project.module.css';
import type { ProjectApi } from './useProject';

/**
 * Sketches, photos, a tech pack or a sample photo (a file up to 350 KB, or a link to a bigger one), and reference links.
 * Up to 6 files; each kept with the request (clp-api shared/project.mjs).
 */
const KINDS: [ProjectFileIn['kind'], string, string[]][] = [
  ['sketch', 'Sketch', ['pdf', 'png', 'jpg', 'jpeg', 'svg']],
  ['photo', 'Photo', ['png', 'jpg', 'jpeg']],
  ['techpack', 'Tech pack', ['pdf', 'ai', 'eps', 'svg', 'png', 'jpg', 'jpeg', 'xlsx', 'xls']],
  ['sample', 'Sample photo', ['png', 'jpg', 'jpeg']],
];
const MAX = 350 * 1024;

export default function ProjectFiles({ x }: { x: ProjectApi }) {
  const [kind, setKind] = useState<ProjectFileIn['kind']>('sketch');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const accept = KINDS.find((k) => k[0] === kind)![2];
  const label = KINDS.find((k) => k[0] === kind)![1];
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const ext = /\.([a-z0-9]{2,4})$/i.exec(file.name)?.[1]?.toLowerCase() ?? '';
    if (!accept.includes(ext)) return setError(`A ${label.toLowerCase()} is a ${accept.map((a) => a.toUpperCase()).join(', ')} file. Or paste a link.`);
    if (file.size > MAX) return setError('That file is over 350 KB. Paste a link to it (Google Drive, Dropbox, WeTransfer) instead.');
    setError('');
    const r = new FileReader();
    r.onload = () => x.addFile({ kind, name: file.name, data: String(r.result) });
    r.readAsDataURL(file);
  };
  const addLink = () => {
    if (!/^https:\/\/\S+$/.test(link.trim())) return setError('Paste the full link, starting with https://');
    setError('');
    x.addFile({ kind, name: `${label} link`, link: link.trim() });
    setLink('');
  };
  return (
    <>
      <div className={p.kinds} role="radiogroup" aria-label="What you’re adding">
        {KINDS.map(([k, n]) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}>
            {n}
          </button>
        ))}
      </div>
      <span className={f.photoRow}>
        <label className={f.photoBtn}>
          Upload a {label}
          <input type="file" hidden accept={accept.map((a) => `.${a}`).join(',')} onChange={pick} aria-label={`Upload a ${label.toLowerCase()}`} disabled={x.files.length >= 6} />
        </label>
        <span className={f.note}>or</span>
        <input className={p.link} value={link} placeholder="Paste a link (https://…)" aria-label={`Link to a ${label.toLowerCase()}`} onChange={(e) => setLink(e.target.value)} />
        <button type="button" className={f.textBtn} disabled={!link.trim() || x.files.length >= 6} onClick={addLink}>
          Add Link
        </button>
      </span>
      {error && (
        <span className={b.error} role="alert">
          {error}
        </span>
      )}
      {x.files.length > 0 && (
        <ul className={p.list}>
          {x.files.map((file, i) => (
            <li key={i}>
              <b>{KINDS.find((k) => k[0] === file.kind)?.[1]}</b> {file.link ?? file.name}
              <button type="button" className={f.textBtn} onClick={() => x.removeFile(i)} aria-label={`Remove ${file.name}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className={b.field}>
        Reference links (optional, one per line)
        <textarea rows={2} value={x.f.refs} aria-invalid={Boolean(x.bad?.refs)} placeholder={'https://…'} onChange={x.set('refs')} />
      </label>
    </>
  );
}
