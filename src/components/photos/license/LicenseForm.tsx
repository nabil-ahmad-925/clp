'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LICENSE_TERMS, LICENSE_USES, askLicense, offerOf, type LicenseTerm, type LicenseUse, type MyLicense } from '@/content/licenses';
import r from '../removal.module.css';
import l from './license.module.css';

/** What they ask for: the use, for how long, the organization it's for and an offer if they want to make one. */
export default function LicenseForm({ albumId, photoId, onSent, onCancel }: { albumId: string; photoId: string; onSent: (item: MyLicense) => void; onCancel: () => void }) {
  const [use, setUse] = useState<LicenseUse | ''>('');
  const [term, setTerm] = useState<LicenseTerm>('1y');
  const [org, setOrg] = useState('');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const offer = offerOf(typed);
  const ready = Boolean(use) && org.trim().length >= 2 && offer !== null;
  const send = async () => {
    if (!use || offer === null) return;
    setBusy(true);
    setError('');
    try {
      const { item } = await askLicense(albumId, { photoId, use, term, org: org.trim(), ...(offer ? { offer } : {}) });
      onSent(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
      setBusy(false);
    }
  };
  return (
    <div className={r.box}>
      <strong>How will you use it?</strong>
      {LICENSE_USES.map((u) => (
        <label key={u.id} className={r.choice}>
          <input type="radio" name="license-use" checked={use === u.id} onChange={() => setUse(u.id)} />
          {u.label} <span className={l.hint}>{u.hint}</span>
        </label>
      ))}
      <div className={l.two}>
        <label className={l.field}>
          <span>For how long</span>
          <select value={term} onChange={(e) => setTerm(e.target.value as LicenseTerm)}>
            {LICENSE_TERMS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className={l.field}>
          <span>Your offer in $ (optional)</span>
          <input type="number" inputMode="numeric" min={1} max={100000} step={1} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="150" />
        </label>
      </div>
      <label className={l.field}>
        <span>Organization it’s for</span>
        <input maxLength={120} value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Newspaper, brand or agency" />
      </label>
      {offer === null && <p className={r.error}>Offers are whole dollars, $1 to $100,000.</p>}
      <p className={l.hint}>Photos with under-18s in them can be licensed for editorial use only. The photographer approves and sets the price.</p>
      {error && (
        <p className={r.error} role="alert">
          {error}
        </p>
      )}
      <div className={r.row}>
        <Link href="/content-creation-licensing/" className={l.more}>
          How Licensing Works
        </Link>
        <button type="button" className={r.cancel} disabled={busy} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className={r.send} disabled={busy || !ready} onClick={() => void send()}>
          {busy ? 'Sending…' : 'Send Request'}
        </button>
      </div>
    </div>
  );
}
