'use client';

import { useState, type ChangeEvent } from 'react';
import { money } from '@/content/wholesale';
import w from '../../wholesale.module.css';
import s from './specs.module.css';
import { ACCEPT, KINDS, MAX_BYTES, type ItemSpecs, type Kind } from './useItemSpecs';

/**
 * Step 1 for an item made from scratch, Build to Your Specs (in place of Item Color): each spec option with its price
 * change per piece, the uploads CLP asks for (a file or a link; required ones say so), and Make a Sample First with its
 * price and time. Ends, like the page, in Request a Quote.
 */
const signed = (p: number) => (p ? `${p > 0 ? '+' : '−'}${money(Math.abs(p))}/pc` : 'Included');

function Upload({ k, label, sp }: { k: Kind; label: string; sp: ItemSpecs }) {
  const rule = sp.specs!.uploads[k];
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const f = sp.files[k];
  const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const ext = /\.([a-z0-9]{2,4})$/i.exec(file.name)?.[1]?.toLowerCase() ?? '';
    if (!ACCEPT[k].includes(ext)) return setError(`Use a ${ACCEPT[k].map((x) => x.toUpperCase()).join(', ')} file, or paste a link.`);
    if (file.size > MAX_BYTES) return setError('That file is over 350 KB. Paste a link to it (Google Drive, Dropbox, WeTransfer) instead.');
    setError('');
    const r = new FileReader();
    r.onload = () => sp.setFile(k, { name: file.name, data: String(r.result) });
    r.readAsDataURL(file);
  };
  const useLink = () => {
    if (!/^https:\/\/\S+$/.test(link.trim())) return setError('Paste the full link, starting with https://');
    setError('');
    sp.setFile(k, { name: label, link: link.trim() });
    setLink('');
  };
  return (
    <div className={s.up} data-missing={sp.missing.includes(k)}>
      <span className={s.upHead}>
        <b>{label}</b>
        <small>{rule === 'required' ? 'Required' : 'Optional'}</small>
      </span>
      {f ? (
        <span className={s.have}>
          {f.link ? 'Link: ' : ''}
          {f.link ?? f.name}
          <button type="button" onClick={() => sp.setFile(k, null)} aria-label={`Remove the ${label.toLowerCase()}`}>
            Remove
          </button>
        </span>
      ) : (
        <span className={s.add}>
          <label className={s.file}>
            Upload a File
            <input type="file" hidden accept={ACCEPT[k].map((x) => `.${x}`).join(',')} onChange={pickFile} aria-label={`Upload your ${label.toLowerCase()}`} />
          </label>
          <span className={s.or}>or</span>
          <input className={s.link} value={link} placeholder="Paste a link (https://…)" aria-label={`Link to your ${label.toLowerCase()}`} onChange={(e) => setLink(e.target.value)} />
          <button type="button" className={s.use} onClick={useLink} disabled={!link.trim()}>
            Use Link
          </button>
        </span>
      )}
      {error && (
        <span className={s.err} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default function SpecsStep({ sp }: { sp: ItemSpecs }) {
  const S = sp.specs!;
  const ups = KINDS.filter(([k]) => S.uploads[k] !== 'off');
  return (
    <div className={w.step}>
      <span className={w.stepHead}>
        <span className={w.stepN}>1</span>
        <strong>Build to Your Specs</strong>
      </span>
      <p className={s.lead}>Made from scratch to your specs. Pick each option, add what we should follow, and we quote it.</p>
      {S.options.map((o) => (
        <div key={o.id} className={s.opt} data-missing={sp.missing.includes(o.id)}>
          <span className={s.optName}>{o.n}</span>
          <div className={s.chips} role="radiogroup" aria-label={o.n}>
            {o.vals.map((v) => (
              <button key={v.v} type="button" role="radio" aria-checked={sp.picks[o.id] === v.v} className={s.chip} onClick={() => sp.pick(o.id, v.v)}>
                {v.n}
                <small>{signed(v.p)}</small>
              </button>
            ))}
          </div>
        </div>
      ))}
      {ups.map(([k, n]) => (
        <Upload key={k} k={k} label={n} sp={sp} />
      ))}
      {S.sample.on && (
        <label className={s.sample}>
          <input type="checkbox" checked={sp.sample} onChange={(e) => sp.setSample(e.target.checked)} />
          <span>
            <b>Make a Sample First</b>
            <small>
              {money(S.sample.price)} · about {S.sample.days} days. Approve the sample, then we make the rest.
            </small>
          </span>
        </label>
      )}
      {sp.each !== 0 && <p className={s.adds}>Your choices add {signed(sp.each)} to the price.</p>}
    </div>
  );
}
