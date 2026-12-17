import options from '@/content/data/rentalOptions.json';
import type { PartyRequest, RentalRequest, VenuePackage, VenueSpace } from '@/content/venue';

/** The pop-up's form (a party's fields and a space's), what still stops it, and what it sends. */
export type VenueForm = {
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  website: string;
  agreed: boolean;
  note: string;
  guests: string;
  addons: string[];
  honoree: string;
  hours: number;
  headcount: string;
  /** "use|activity" (rentalOptions.json). */
  activity: string;
  kind: string;
  organization: string;
  kids: boolean;
  supervisor: string;
};
export const ACTIVITIES = (['regular', 'special'] as const).flatMap((use) => options.activities[use].map(([id, label]) => [`${use}|${id}`, label] as const));
export const RENTER_KINDS = options.kinds;

export const startForm = (user: { name?: string; email?: string } | null, pack?: VenuePackage): VenueForm => ({
  date: '', time: '', name: user?.name ?? '', email: user?.email ?? '', phone: '', website: '', agreed: false, note: '',
  guests: String(pack?.guestsMin ?? ''), addons: [], honoree: '',
  hours: 1, headcount: '', activity: ACTIVITIES[0][0], kind: 'individual', organization: '', kids: false, supervisor: '',
});

const whole = (s: string) => /^\d+$/.test(s.trim()) && Number(s) > 0;

/** The first thing missing, for the line under the button ('' when it can be sent). */
export function missingOf(f: VenueForm, pack?: VenuePackage): string {
  if (!f.date) return 'Pick a date.';
  if (!f.time) return 'Pick a time.';
  if (pack && !whole(f.guests)) return 'Say how many guests.';
  if (pack && Number(f.guests) > pack.guestsMax) return `${pack.name} is for up to ${pack.guestsMax} guests.`;
  if (!pack && !whole(f.headcount)) return 'Say how many people.';
  if (!pack && f.kids && !f.supervisor.trim()) return 'Name the supervising adult.';
  if (!f.name.trim()) return 'Add your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return 'Add your email.';
  return f.agreed ? '' : 'Agree to the waiver to continue.';
}

const booker = (p: string, f: VenueForm) => ({ p, date: f.date, startTime: f.time, name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), agreed: f.agreed, website: f.website });
export const partyBody = (p: string, f: VenueForm, pack: VenuePackage): PartyRequest => ({ ...booker(p, f), packageId: pack.id, guests: Number(f.guests), addons: f.addons, honoree: f.honoree.trim(), note: f.note.trim() });
export function rentalBody(p: string, f: VenueForm, space: VenueSpace): RentalRequest {
  const [use, activity] = f.activity.split('|');
  return { ...booker(p, f), spaceId: space.id, hours: f.hours, headcount: Number(f.headcount), use: use as RentalRequest['use'], activity, kind: f.kind, organization: f.organization.trim(), details: f.note.trim(), kidsWithoutParent: f.kids, supervisor: f.kids ? f.supervisor.trim() : '' };
}
