/**
 * Shared by the site (Moments: members add their photos) and the admin (copied there by scripts/sync-widgets.mjs).
 *
 * Prepares a photo for an album in the browser, before anything is uploaded:
 *   - its original, with its metadata removed (camera EXIF with GPS location, XMP, IPTC, text chunks); a JPEG keeps
 *     only its orientation, so it still shows the right way up. Nothing is re-encoded: the pixels stay as shot.
 *   - a web size (2000px on the long side) and a thumbnail (800px), JPEG; a photographer's gallery passes their
 *     watermark: the web size is drawn at its preview side and both are marked (photoWatermark), never the original
 *   - what the API grades it by: its size in pixels, a sharpness score (blur check), a 64-bit fingerprint (dHash: near-
 *     identical shots have close fingerprints) and the date it was taken (EXIF)
 *   - a tiny preview (32px on the long side, a data URL): the blurred cover of a private album on the site
 * Done here so an upload of a hundred photos never waits on (or overloads) the server.
 */
export const PHOTO_TYPES: Record<string, 'jpg' | 'png' | 'webp'> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const MAX_PHOTO_BYTES = 30 * 1024 * 1024;
import { drawWatermark, type Watermark } from './photoWatermark';

const WEB_SIDE = 2000;
const THUMB_SIDE = 800;
const PREVIEW_SIDE = 32;
/** The sharpness check's working size (long side). */
const SHARP_SIDE = 640;

export type ProcessedPhoto = {
  file: File;
  contentType: string;
  ext: 'jpg' | 'png' | 'webp';
  original: Blob;
  web: Blob;
  thumb: Blob;
  width: number;
  height: number;
  sharpness: number;
  hash: string;
  takenAt?: string;
  preview: string;
};

export function photoProblem(file: File) {
  if (!PHOTO_TYPES[file.type]) {
    return /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)
      ? 'HEIC photos aren’t supported: export them as JPEG first.'
      : 'Use JPEG, PNG or WebP photos.';
  }
  if (file.size > MAX_PHOTO_BYTES) return 'Photos must be 30 MB or smaller.';
  return '';
}

// --- EXIF (JPEG): orientation and the date taken ---------------------------------------------------------------------

type Exif = { orientation?: number; takenAt?: string };

/** Reads a JPEG's EXIF block (an APP1 "Exif" segment): its orientation and DateTimeOriginal. */
function readExif(bytes: Uint8Array): Exif {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint16(0) !== 0xffd8) return {};
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) return {};
    const marker = bytes[offset + 1];
    if (marker === 0xda || marker === 0xd9) return {};
    const length = view.getUint16(offset + 2);
    if (marker === 0xe1 && length > 8 && String.fromCharCode(...bytes.subarray(offset + 4, offset + 8)) === 'Exif') {
      return parseTiff(view, offset + 10, length - 8);
    }
    offset += 2 + length;
  }
  return {};
}

function parseTiff(view: DataView, start: number, size: number): Exif {
  const end = start + size;
  if (end > view.byteLength) return {};
  const little = view.getUint16(start) === 0x4949;
  const u16 = (o: number) => view.getUint16(start + o, little);
  const u32 = (o: number) => view.getUint32(start + o, little);
  const entries = (ifd: number) => {
    const out = new Map<number, { type: number; count: number; at: number }>();
    if (ifd <= 0 || start + ifd + 2 > end) return out;
    const n = u16(ifd);
    for (let i = 0; i < n; i++) {
      const e = ifd + 2 + i * 12;
      if (start + e + 12 > end) break;
      out.set(u16(e), { type: u16(e + 2), count: u32(e + 4), at: e + 8 });
    }
    return out;
  };
  const exif: Exif = {};
  const ifd0 = entries(u32(4));
  const orientation = ifd0.get(0x0112);
  if (orientation?.type === 3) exif.orientation = u16(orientation.at);
  const sub = ifd0.get(0x8769);
  if (sub) {
    const date = entries(u32(sub.at)).get(0x9003) ?? ifd0.get(0x0132);
    if (date?.type === 2 && date.count >= 19) {
      const at = date.count > 4 ? u32(date.at) : date.at;
      if (start + at + 19 <= end) {
        const text = String.fromCharCode(...new Uint8Array(view.buffer, view.byteOffset + start + at, 19));
        const m = text.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/);
        if (m && m[1] !== '0000') exif.takenAt = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}`;
      }
    }
  }
  return exif;
}

// --- Removing metadata from originals ---------------------------------------------------------------------------------

/** A minimal EXIF segment holding only the orientation (so a stripped JPEG still shows the right way up). */
function orientationSegment(orientation: number) {
  const seg = new Uint8Array(36);
  const v = new DataView(seg.buffer);
  v.setUint16(0, 0xffe1);
  v.setUint16(2, 34);
  seg.set([0x45, 0x78, 0x69, 0x66, 0, 0], 4); // "Exif\0\0"
  seg.set([0x4d, 0x4d], 10); // big-endian TIFF
  v.setUint16(12, 0x2a);
  v.setUint32(14, 8);
  v.setUint16(18, 1); // one entry
  v.setUint16(20, 0x0112); // Orientation
  v.setUint16(22, 3); // SHORT
  v.setUint32(24, 1);
  v.setUint16(28, orientation);
  v.setUint32(32, 0); // no next IFD
  return seg;
}

const UNREADABLE = 'This photo couldn’t be read (the file may be damaged). Export it again as JPEG.';

/**
 * Where the main image of a JPEG ends (after its EOI marker), from its first SOS: entropy-coded data runs until a
 * marker (0xFF not followed by 0x00 or a restart marker); tables and further scans (progressive JPEGs) have lengths.
 * Whatever follows (the multi-picture previews and motion-photo video phones append, with their own EXIF) is left out.
 */
function endOfImage(bytes: Uint8Array, view: DataView, at: number) {
  let i = at;
  while (i + 4 <= bytes.length) {
    const marker = bytes[i + 1];
    i += 2 + view.getUint16(i + 2);
    if (marker === 0xda) {
      while (i + 1 < bytes.length && !(bytes[i] === 0xff && bytes[i + 1] !== 0x00 && !(bytes[i + 1] >= 0xd0 && bytes[i + 1] <= 0xd7))) i++;
    }
    if (i + 1 >= bytes.length || bytes[i] !== 0xff) throw new Error(UNREADABLE);
    while (i + 2 < bytes.length && bytes[i + 1] === 0xff) i++;
    if (bytes[i + 1] === 0xd9) return i + 2;
  }
  throw new Error(UNREADABLE);
}

/**
 * A JPEG without APP1 (EXIF, XMP), APP13 (IPTC), comments, the multi-picture index (APP2 "MPF") and anything after
 * its main image; the rest (JFIF, ICC colour profile, the image data) is kept byte for byte, and the orientation is put
 * back.
 */
function stripJpeg(bytes: Uint8Array, orientation?: number): Uint8Array<ArrayBuffer> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 4 || view.getUint16(0) !== 0xffd8) throw new Error(UNREADABLE);
  const parts: Uint8Array[] = [bytes.subarray(0, 2)];
  if (orientation && orientation !== 1) parts.push(orientationSegment(orientation));
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    // Fill bytes between segments.
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (marker === 0xda) {
      parts.push(bytes.subarray(offset, endOfImage(bytes, view, offset)));
      return concat(parts);
    }
    const length = view.getUint16(offset + 2);
    const segment = bytes.subarray(offset, offset + 2 + length);
    const mpf = marker === 0xe2 && String.fromCharCode(...bytes.subarray(offset + 4, offset + 8)) === 'MPF\0';
    if (marker !== 0xe1 && marker !== 0xed && marker !== 0xfe && !mpf) parts.push(segment);
    offset += 2 + length;
  }
  throw new Error(UNREADABLE);
}

/** A PNG without its metadata chunks (eXIf, tEXt, zTXt, iTXt, tIME). */
function stripPng(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts: Uint8Array[] = [bytes.subarray(0, 8)];
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    const chunk = bytes.subarray(offset, offset + 12 + length);
    if (!['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME'].includes(type)) parts.push(chunk);
    offset += 12 + length;
  }
  return concat(parts);
}

/** A WebP without its EXIF and XMP chunks (and their flags in VP8X). */
function stripWebp(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (String.fromCharCode(...bytes.subarray(0, 4)) !== 'RIFF' || String.fromCharCode(...bytes.subarray(8, 12)) !== 'WEBP') return concat([bytes]);
  const chunks: Uint8Array[] = [];
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const fourcc = String.fromCharCode(...bytes.subarray(offset, offset + 4));
    const size = view.getUint32(offset + 4, true);
    const padded = size + (size % 2);
    const chunk = bytes.slice(offset, offset + 8 + padded);
    if (fourcc === 'VP8X' && chunk.length > 8) chunk[8] &= ~(0x08 | 0x04);
    if (fourcc !== 'EXIF' && fourcc !== 'XMP ') chunks.push(chunk);
    offset += 8 + padded;
  }
  const body = concat(chunks);
  const out = new Uint8Array(12 + body.length);
  out.set(bytes.subarray(0, 12));
  new DataView(out.buffer).setUint32(4, 4 + body.length, true);
  out.set(body, 12);
  return out;
}

function concat(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// --- Pixels: sizes, sharpness, fingerprint ---------------------------------------------------------------------------

type Source = ImageBitmap | HTMLImageElement | HTMLCanvasElement;

/** The photo decoded, turned the right way up (browsers apply the EXIF orientation when decoding). */
async function decode(file: File): Promise<{ source: Source; width: number; height: number; release: () => void }> {
  try {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
  } catch {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      throw new Error('This file couldn’t be read as a photo.');
    }
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, release: () => URL.revokeObjectURL(url) };
  }
}

function canvas(width: number, height: number) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d', { willReadFrequently: false });
  if (!ctx) throw new Error('Your browser can’t prepare photos (no canvas).');
  return { c, ctx };
}

/** The photo drawn at most `side` px on its long side (never enlarged), on white (JPEG has no transparency). */
function drawScaled(source: Source, width: number, height: number, side: number) {
  const scale = Math.min(1, side / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const { c, ctx } = canvas(w, h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, w, h);
  return { c, ctx, w, h };
}

const toJpeg = (c: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not make a JPEG of this photo.'))), 'image/jpeg', quality));

/** Luminance (0–255) of every pixel of an image drawn on a canvas. */
function grey(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const data = ctx.getImageData(0, 0, w, h).data;
  const out = new Float32Array(w * h);
  for (let i = 0, p = 0; i < out.length; i++, p += 4) out[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  return out;
}

/**
 * How sharp the photo is: the variance of its Laplacian (edges), in each of 3 × 3 tiles at 640px, the sharpest tile's.
 * The sharpest part counts, so a sharp subject on a soft background isn't taken for a blurry photo.
 */
export function sharpnessOf(lum: Float32Array, w: number, h: number) {
  const tiles = 3;
  let best = 0;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x0 = Math.max(1, Math.floor((tx * w) / tiles));
      const x1 = Math.min(w - 1, Math.floor(((tx + 1) * w) / tiles));
      const y0 = Math.max(1, Math.floor((ty * h) / tiles));
      const y1 = Math.min(h - 1, Math.floor(((ty + 1) * h) / tiles));
      let n = 0;
      let sum = 0;
      let sq = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = y * w + x;
          const lap = lum[i - 1] + lum[i + 1] + lum[i - w] + lum[i + w] - 4 * lum[i];
          sum += lap;
          sq += lap * lap;
          n++;
        }
      }
      if (n) best = Math.max(best, sq / n - (sum / n) ** 2);
    }
  }
  return Math.round(best * 10) / 10;
}

/**
 * The 64-bit difference hash: the grey image averaged into 9 × 8 cells, each row's neighbours compared; 16 hex digits.
 * Averaging (not a direct 9 × 8 resize, which aliases) keeps the hash of a re-saved or resized copy almost the same.
 */
function dHash(lum: Float32Array, w: number, h: number) {
  const cells = new Float32Array(72);
  for (let row = 0; row < 8; row++) {
    const y0 = Math.floor((row * h) / 8);
    const y1 = Math.max(y0 + 1, Math.floor(((row + 1) * h) / 8));
    for (let col = 0; col < 9; col++) {
      const x0 = Math.floor((col * w) / 9);
      const x1 = Math.max(x0 + 1, Math.floor(((col + 1) * w) / 9));
      let sum = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) sum += lum[y * w + x];
      cells[row * 9 + col] = sum / ((x1 - x0) * (y1 - y0));
    }
  }
  let hex = '';
  for (let row = 0; row < 8; row++) {
    let byte = 0;
    for (let col = 0; col < 8; col++) byte = (byte << 1) | (cells[row * 9 + col] > cells[row * 9 + col + 1] ? 1 : 0);
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

/** Prepares one photo (see the top of this file). Throws with a readable message when it can't. */
export async function processPhoto(file: File, watermark?: Watermark | null): Promise<ProcessedPhoto> {
  const problem = photoProblem(file);
  if (problem) throw new Error(problem);
  const ext = PHOTO_TYPES[file.type];
  const bytes = new Uint8Array(await file.arrayBuffer());
  const exif = ext === 'jpg' ? readExif(bytes) : {};
  const original = new Blob([ext === 'jpg' ? stripJpeg(bytes, exif.orientation) : ext === 'png' ? stripPng(bytes) : stripWebp(bytes)], { type: file.type });

  const decoded = await decode(file);
  try {
    const { source, width, height } = decoded;
    const web = drawScaled(source, width, height, watermark ? Math.min(WEB_SIDE, watermark.side) : WEB_SIDE);
    // The checks and the tiny preview come from the clean web size (already scaled down, so quick)...
    const sharp = drawScaled(web.c, web.w, web.h, SHARP_SIDE);
    const lum = grey(sharp.ctx, sharp.w, sharp.h);
    const sharpness = sharpnessOf(lum, sharp.w, sharp.h);
    const hash = dHash(lum, sharp.w, sharp.h);
    const tiny = drawScaled(web.c, web.w, web.h, PREVIEW_SIDE);
    const preview = tiny.c.toDataURL('image/jpeg', 0.6);
    // ...then the previews people see are marked: the web size, and the thumbnail drawn from it.
    if (watermark) drawWatermark(web.ctx, web.w, web.h, watermark);
    const webBlob = await toJpeg(web.c, 0.85);
    const thumb = drawScaled(web.c, web.w, web.h, THUMB_SIDE);
    const thumbBlob = await toJpeg(thumb.c, 0.8);
    for (const x of [web, thumb, sharp, tiny]) x.c.width = 0;
    return {
      file,
      contentType: file.type,
      ext,
      original,
      web: webBlob,
      thumb: thumbBlob,
      width,
      height,
      sharpness,
      hash,
      takenAt: exif.takenAt,
      preview,
    };
  } finally {
    decoded.release();
  }
}
