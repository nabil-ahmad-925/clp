import type { BookingPricing } from './bookingPrice';
import { mfg } from './manufacturingApi';
import { call, read } from './partnerPages';
import { signedInToken } from './partnerSession';

/**
 * A partner's spaces and party packages (the Events API's public venue routes): what the partner page's Spaces and
 * Parties tabs show, the smart times free on a day, a party booked and a space asked for.
 */
export type VenueSpace = { id: string; name: string; type?: string; rate: number; unit: 'hour' | 'half day' | 'day'; opens: string; closes: string; holidays: 'closed' | 'open' };
export type VenueAddon = { name: string; price: number; per: 'party' | 'guest' };
export type VenuePackage = {
  id: string;
  kind: string;
  name: string;
  price: number;
  guestsMin: number;
  guestsMax: number;
  extraGuest: number;
  deposit: number;
  ages?: string;
  includes: string[];
  addons: VenueAddon[];
  days: number[];
  times: string[];
  minutes: number;
  waiverName?: string;
};
export type Venue = { partner: { name: string; slug: string }; spaces: VenueSpace[]; packages: VenuePackage[]; pricing: { rental: BookingPricing; party: BookingPricing } };
export type FreeTimes = { closed: { name: string } | null; slots: { time: string; free: boolean; why?: string }[] };
export type DirectorySpace = VenueSpace & { partner: { name: string; slug: string } };
export type DirectorySpaces = { items: DirectorySpace[]; total: number; page: number; pages: number };

const query = (params: Record<string, string | number>) => mfg(`/events/venue?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`);

export const fetchVenue = (slug: string) => read<Venue>(query({ p: slug }));
export const fetchFreeTimes = (slug: string, date: string, what: { package: string } | { space: string; hours: number }) => read<FreeTimes>(query({ p: slug, free: 1, date, ...what }));
export const fetchDirectorySpaces = (q: string, page: number) => read<DirectorySpaces>(query({ directory: 1, q, page }));

type Booker = { p: string; date: string; startTime: string; name: string; email: string; phone: string; agreed: boolean; website: string };
export type PartyRequest = Booker & { packageId: string; guests: number; addons: string[]; honoree: string; note: string };
export type RentalRequest = Booker & { spaceId: string; hours: number; headcount: number; use: 'regular' | 'special'; activity: string; kind: string; organization: string; details: string; kidsWithoutParent: boolean; supervisor: string };
export type Booked = { id: string; date: string; startTime: string; endTime: string; total: number; discount?: number; discountLabel?: string; fee?: number; feeBy?: 'absorb' | 'pass'; deposit?: number };

/** Signed in: the token goes along, so the host's member or partner discount applies (the API checks it). */
async function post<T>(path: string, body: unknown) {
  const token = await signedInToken();
  return call<T>(mfg(path), { method: 'POST', body: JSON.stringify(body), ...(token ? { headers: { authorization: `Bearer ${token}` } } : {}) });
}
export const bookParty = async (body: PartyRequest) => (await post<{ party: Booked }>('/events/venue/party', body)).party;
export const requestRental = async (body: RentalRequest) => (await post<{ rental: Booked }>('/events/venue/rental', body)).rental;
