import { processPhoto, type ProcessedPhoto } from './photoProcessing';
import type { Watermark } from './photoWatermark';

/**
 * Uploads photos to an album from the browser, the same for the admin (an album's owner) and the site (Moments: a
 * member adds theirs): each is prepared (photoProcessing: resized, metadata removed, graded), its three files PUT to
 * presigned uploads, then registered. `presign` and `register` are the caller's API calls. A photo that can't be
 * prepared or uploaded is skipped and listed in `failed`; an error of the API itself (the album closed, too many
 * photos…) stops the upload and is thrown. Copied to the admin by scripts/sync-widgets.mjs.
 */
export type SignedUpload = { url: string; headers: Record<string, string> };
export type PhotoUploadTarget = { id: string; ext: string; original: SignedUpload; web: SignedUpload; thumb: SignedUpload };
export type PhotoFileSize = { contentType: string; size: number; webSize: number; thumbSize: number };
/** What the uploader measured of a photo it uploaded (the API grades it from these). */
export type UploadedPhoto = { id: string; ext: string; width: number; height: number; bytes: number; sharpness?: number; hash?: string; takenAt?: string; name: string; preview?: string };
export type UploadProgress = {
  total: number;
  /** Photos finished (added, or failed). */
  done: number;
  failed: { name: string; error: string }[];
};
export type PhotoUploadApi = { presign: (files: PhotoFileSize[]) => Promise<PhotoUploadTarget[]>; register: (photos: UploadedPhoto[]) => Promise<void> };

/** Photos prepared and registered together (one presign and one register call each, well within the API's limits). */
const BATCH = 8;

/** Runs `fn` over `items`, at most `limit` at a time, keeping the order of the results. */
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const message = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong');

/** PUTs a file to its presigned upload, once more if the first try fails. */
async function put(target: SignedUpload, body: Blob) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(target.url, { method: 'PUT', headers: target.headers, body });
      if (res.ok) return;
      throw new Error(`The upload was refused (${res.status}).`);
    } catch (err) {
      if (attempt >= 2) throw err instanceof TypeError ? new Error('The upload failed. Check your connection.') : err;
    }
  }
}

const measured = (p: ProcessedPhoto, u: PhotoUploadTarget): UploadedPhoto => ({ id: u.id, ext: u.ext, width: p.width, height: p.height, bytes: p.original.size, sharpness: p.sharpness, hash: p.hash, takenAt: p.takenAt, name: p.file.name, preview: p.preview });

/** `watermark`: a photographer's gallery marks the previews (photoWatermark); the original stays clean. */
export async function sendPhotos(files: File[], api: PhotoUploadApi, onProgress: (progress: UploadProgress) => void, watermark?: Watermark | null): Promise<UploadProgress> {
  const progress: UploadProgress = { total: files.length, done: 0, failed: [] };
  const report = () => onProgress({ ...progress, failed: [...progress.failed] });
  const fail = (name: string, err: unknown) => {
    progress.failed.push({ name, error: message(err) });
    progress.done += 1;
    report();
  };
  report();
  for (let start = 0; start < files.length; start += BATCH) {
    const prepared = await mapLimit(files.slice(start, start + BATCH), 2, (file) => processPhoto(file, watermark).catch((err) => (fail(file.name, err), null)));
    const ready = prepared.filter((p): p is ProcessedPhoto => p !== null);
    if (!ready.length) continue;
    const uploads = await api.presign(ready.map((p) => ({ contentType: p.contentType, size: p.original.size, webSize: p.web.size, thumbSize: p.thumb.size })));
    const sent = await mapLimit(ready, 3, (p, i) =>
      Promise.all([put(uploads[i].original, p.original), put(uploads[i].web, p.web), put(uploads[i].thumb, p.thumb)]).then(
        () => true,
        (err) => (fail(p.file.name, err), false),
      ),
    );
    const photos = ready.flatMap((p, i) => (sent[i] ? [measured(p, uploads[i])] : []));
    if (photos.length) {
      await api.register(photos);
      progress.done += photos.length;
      report();
    }
  }
  return progress;
}
