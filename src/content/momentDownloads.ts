import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';
import type { MomentPhoto } from './moments';

/**
 * Downloads of Moments originals (the design's "downloads only of you"): a member downloads the photos they added, or
 * tagged themselves or their kids in, at full quality for personal use. The API logs each one for the host and writes the member's name into the file.
 */
export type MomentDownload = { url: string; filename: string; marked: boolean };

/** What a member may download, as the API decides it: the photos they added or tagged (finding them by face comes later). */
export const canDownload = (p: Pick<MomentPhoto, 'downloadable'>) => p.downloadable;

export const downloadMomentPhoto = (albumId: string, photoId: string) =>
  partnerCall<MomentDownload>(mfg(`/me/moments/${encodeURIComponent(albumId)}/download`), { method: 'POST', body: JSON.stringify({ photoId }) });

/** Saves a downloaded file (its link answers "attachment", so the page stays where it is). */
export function saveFile(d: MomentDownload) {
  const a = document.createElement('a');
  a.href = d.url;
  a.download = d.filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
export type DownloadProgress = { done: number; total: number; failed: { id: string; error: string }[] };

/** Downloads these photos one at a time (a short pause between, so the browser saves each); failures are kept, not thrown. */
export async function downloadPhotos(albumId: string, ids: string[], onProgress: (p: DownloadProgress) => void) {
  const progress: DownloadProgress = { done: 0, total: ids.length, failed: [] };
  onProgress({ ...progress });
  for (const id of ids) {
    try {
      saveFile(await downloadMomentPhoto(albumId, id));
    } catch (err) {
      progress.failed.push({ id, error: err instanceof Error ? err.message : 'It couldn’t be downloaded.' });
    }
    progress.done += 1;
    onProgress({ ...progress, failed: [...progress.failed] });
    if (progress.done < ids.length) await pause(700);
  }
  return progress;
}
