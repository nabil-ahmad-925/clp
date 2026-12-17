import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * Licensing a photo (the API's shared/licenses): media or a brand, signed in, asks the photographer of a public album
 * to use a photo. The photographer approves at a price, counters or declines, and the asker answers a counter here.
 * Approved waits for payment: no file goes out until checkout is connected.
 */
export const LICENSE_USES = [
  { id: 'editorial', label: 'Editorial', hint: 'News, a story or a report' },
  { id: 'commercial', label: 'Commercial', hint: 'Ads, products or marketing' },
  { id: 'social', label: 'Social for a brand', hint: 'A brand’s social posts' },
] as const;
export const LICENSE_TERMS = [
  { id: '1y', label: '1 year' },
  { id: 'perpetual', label: 'Perpetual' },
] as const;
export type LicenseUse = (typeof LICENSE_USES)[number]['id'];
export type LicenseTerm = (typeof LICENSE_TERMS)[number]['id'];
export type MyLicense = {
  albumId: string;
  photoId: string;
  org: string;
  use: LicenseUse;
  term: LicenseTerm;
  offer?: number;
  price?: number;
  status: 'waiting' | 'countered' | 'approved' | 'declined';
  at: string;
  version: number;
};

export const useLabel = (l: Pick<MyLicense, 'use' | 'term'>) =>
  `${LICENSE_USES.find((u) => u.id === l.use)?.label ?? l.use} · ${LICENSE_TERMS.find((t) => t.id === l.term)?.label ?? l.term}`;
export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/** A whole-dollar offer from what was typed: undefined when empty, null when it isn't 1 to 100,000. */
export function offerOf(typed: string): number | undefined | null {
  if (!typed.trim()) return undefined;
  const n = Number(typed);
  return Number.isInteger(n) && n >= 1 && n <= 100000 ? n : null;
}

/** Their request for this photo (or none), and whether they may send one. */
export const fetchMyLicense = (albumId: string, photoId: string) =>
  partnerCall<{ item: MyLicense | null; can: boolean }>(mfg(`/me/moments/license?${new URLSearchParams({ album: albumId, photo: photoId })}`));

export const askLicense = (albumId: string, input: { photoId: string; use: LicenseUse; term: LicenseTerm; org: string; offer?: number }) =>
  partnerCall<{ item: MyLicense }>(mfg(`/me/moments/license/${encodeURIComponent(albumId)}`), { method: 'POST', body: JSON.stringify(input) });

export const answerCounter = (l: Pick<MyLicense, 'albumId' | 'photoId' | 'version'>, answer: 'accept' | 'decline') =>
  partnerCall<{ item: MyLicense }>(mfg('/me/moments/license/answer'), { method: 'POST', body: JSON.stringify({ albumId: l.albumId, photoId: l.photoId, version: l.version, answer }) });
