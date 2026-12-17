import data from './data/removalReasons.json';
import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * Asking CLP to take a photo of a public Photos album down (the API's shared/removal-requests): signed in, about you
 * or your child. The photo stays up until CLP decides.
 */
export const REMOVAL_REASONS = data.reasons;
export const REMOVAL_RELATIONS = data.relations;

export const askRemoval = (albumId: string, input: { photoId: string; reason: string; relation: string; note: string }) =>
  partnerCall<{ item: { status: string } }>(mfg(`/me/moments/removal/${encodeURIComponent(albumId)}`), { method: 'POST', body: JSON.stringify(input) });
