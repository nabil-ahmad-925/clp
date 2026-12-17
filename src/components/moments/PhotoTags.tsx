'use client';

import { useState } from 'react';
import { addKid } from '@/content/household';
import { tagPhoto, type MomentPerson, type MomentPhoto } from '@/content/moments';
import p from '../people/people.module.css';
import v from './viewer.module.css';

type Props = { albumId: string; photo: MomentPhoto; people: MomentPerson[]; onPhoto: (photo: MomentPhoto, people?: MomentPerson[]) => void };

const YEAR = new Date().getFullYear();
/** The years a kid in the household may be born in (the API takes the last 25). */
const YEARS = Array.from({ length: 26 }, (_, i) => YEAR - i);

/**
 * The design's people tags (opt-in, guardians only for minors): who's in this photo, from the member's own people
 * (themselves and the kids in their household). Only they see their tags. A tag puts the photo under "With <name>"
 * and makes it theirs to download. A kid not in the household yet can be added here (saved to Household & Guardians).
 */
export default function PhotoTags({ albumId, photo, people, onPhoto }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [born, setBorn] = useState('');
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
    }
    setBusy(false);
  };
  const toggle = (person: string) =>
    run(async () => {
      const r = await tagPhoto(albumId, photo.id, person, !photo.tags.includes(person));
      onPhoto(r.photo, r.people);
    });
  const addChild = () =>
    run(async () => {
      const kid = await addKid(name.trim(), Number(born));
      const r = await tagPhoto(albumId, photo.id, kid.id, true);
      onPhoto(r.photo, r.people);
      setAdding(false);
      setName('');
      setBorn('');
    });
  return (
    <div className={v.tags}>
      <strong className={v.tagsTitle}>In This Photo</strong>
      <div className={v.reactions} role="group" aria-label="Tag who’s in this photo">
        {people.map((x) => (
          <button key={x.person} type="button" className={v.reaction} aria-pressed={photo.tags.includes(x.person)} disabled={busy} onClick={() => void toggle(x.person)}>
            {photo.tags.includes(x.person) ? '✓ ' : '+ '}
            {x.name}
          </button>
        ))}
        {!adding && (
          <button type="button" className={v.textBtn} disabled={busy} onClick={() => setAdding(true)}>
            Add My Child
          </button>
        )}
      </div>
      {adding && (
        <div className={v.addKid}>
          <input className={p.input} value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="Child’s name" aria-label="Child’s name" />
          <select className={p.input} value={born} onChange={(e) => setBorn(e.target.value)} aria-label="Year born">
            <option value="">Year born</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <div className={p.row}>
            <button type="button" className={`${p.secondary} ${p.sm}`} disabled={busy} onClick={() => setAdding(false)}>
              Cancel
            </button>
            <button type="button" className={`${p.primary} ${p.sm}`} disabled={busy || !name.trim() || !born} onClick={() => void addChild()}>
              Add and Tag
            </button>
          </div>
          <span className={p.small}>Saved to your Household & Guardians, for your own child only.</span>
        </div>
      )}
      <span className={p.small}>Only you see your tags. Tag yourself or your kids to find these photos later and download them.</span>
      {error && <span className={p.error}>{error}</span>}
    </div>
  );
}
