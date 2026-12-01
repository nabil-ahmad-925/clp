import tagLabels from '@/content/data/listingTags.json';
import { isBookable, toItem, type SavedPlace } from '@/content/listings';
import type { PartnerPageResponse } from '@/content/partnerPages';
import { dollars } from './format';

/** A listing on a partner's page (its Experiences tab, and Next Up on About). */
export type Experience = PartnerPageResponse['experiences'][number];
/** A listing's waitlist on this page: sold out with it open (people waiting), and this device's place in it. */
export type Wait = { soldOut?: { waiting: number }; place?: SavedPlace };

export const AGES = tagLabels.ages as Record<string, string>;
const CITIES = tagLabels.cities as Record<string, string>;

export const priceOf = (l: { priceMin?: number; priceMax?: number }) =>
  l.priceMin == null ? '' : (l.priceMax ?? l.priceMin) === 0 ? 'Free' : l.priceMin === (l.priceMax ?? l.priceMin) ? dollars(l.priceMin) : `${dollars(l.priceMin)}+`;
export const cityOf = (l: Experience) => CITIES[l.tags.find((t) => CITIES[t]) ?? ''] ?? l.subtitle ?? '';
export const isExperience = (l: Experience) => !l.listingType || l.listingType === 'experiences';
/** Its button when sold out with a waitlist: join it, or (joined) see the place. */
export const waitLabel = (l: Experience, w: Wait) => (w.soldOut && isBookable(toItem(l)) ? (w.place ? 'On the waitlist ✓' : 'Join Waitlist') : undefined);
export const ctaOf = (l: Experience) => (!isBookable(toItem(l)) ? 'Details' : priceOf(l) === 'Free' ? 'RSVP' : 'Book Now');
