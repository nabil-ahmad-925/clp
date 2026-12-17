'use client';

import { useState } from 'react';
import { REACTIONS, REPORT_REASONS, hidePhoto, reactToPhoto, reportPhoto, type MomentPerson, type MomentPhoto, type Reaction, type ReportReason } from '@/content/moments';
import p from '../people/people.module.css';
import PhotoComments from './PhotoComments';
import PhotoDownload from './PhotoDownload';
import PhotoFeature from './PhotoFeature';
import PhotoTags from './PhotoTags';
import s from './moments.module.css';
import v from './viewer.module.css';

type Props = {
  albumId: string;
  photo: MomentPhoto;
  /** The member's people to tag (themselves and their household's kids). */
  people: MomentPerson[];
  /** The photo after an action (and, after a tag, their people's new counts). */
  onPhoto: (p: MomentPhoto, people?: MomentPerson[]) => void;
  /** Reported: it leaves the album for now. */
  onReported: () => void;
};

/** The viewer's side (the design's): who added it, its download, reactions, who's in it, comments, Hide My Child and Report. */
export default function PhotoSide({ albumId, photo, people, onPhoto, onReported }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<ReportReason | ''>('');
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
  const react = (r: Reaction) => run(async () => onPhoto(await reactToPhoto(albumId, photo.id, photo.mine === r ? null : r)));
  const hide = () => run(async () => onPhoto(await hidePhoto(albumId, photo.id, !photo.hiddenByMe)));
  const report = () =>
    run(async () => {
      await reportPhoto(albumId, photo.id, reason);
      onReported();
    });
  return (
    <div className={v.side}>
      <span className={p.small}>Added by {photo.addedByMe ? 'you' : photo.by}</span>
      <PhotoDownload albumId={albumId} photo={photo} people={people} />
      <PhotoFeature albumId={albumId} photo={photo} onPhoto={onPhoto} />
      <div className={v.reactions} role="group" aria-label="Reactions">
        {(Object.keys(REACTIONS) as Reaction[]).map((r) => (
          <button key={r} type="button" className={v.reaction} aria-pressed={photo.mine === r} disabled={busy} onClick={() => void react(r)}>
            {REACTIONS[r]} {photo.reactions[r]}
          </button>
        ))}
      </div>
      <PhotoTags albumId={albumId} photo={photo} people={people} onPhoto={onPhoto} />
      <PhotoComments albumId={albumId} photo={photo} onPhoto={onPhoto} />
      {photo.hiddenByMe && <span className={p.note}>Hidden from the album’s other members. Only you see it here.</span>}
      {reporting ? (
        <div className={v.report}>
          <strong>Why are you reporting it?</strong>
          {REPORT_REASONS.map(({ id, label: text }) => (
            <label key={id} className={s.check}>
              <input type="radio" name="reason" checked={reason === id} onChange={() => setReason(id)} />
              {text}
            </label>
          ))}
          <div className={p.row}>
            <button type="button" className={`${p.secondary} ${p.sm}`} disabled={busy} onClick={() => setReporting(false)}>
              Cancel
            </button>
            <button type="button" className={`${p.danger} ${p.sm}`} disabled={busy || !reason} onClick={() => void report()}>
              Report Photo
            </button>
          </div>
          <span className={p.small}>The host and CLP look at it. It stays hidden while they do.</span>
        </div>
      ) : (
        <div className={p.row}>
          <button type="button" className={v.textBtn} disabled={busy} onClick={() => void hide()}>
            {photo.hiddenByMe ? 'Show to Others Again' : 'Hide My Child'}
          </button>
          <button type="button" className={v.textBtn} disabled={busy} onClick={() => setReporting(true)}>
            Report
          </button>
        </div>
      )}
      {error && <span className={p.error}>{error}</span>}
    </div>
  );
}
