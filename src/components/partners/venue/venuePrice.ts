import { bookingMoney } from '@/content/bookingPrice';
import type { VenuePackage, VenueSpace } from '@/content/venue';

/** What the Spaces and Parties pop-up works out before the API does, the same way (Compete-Like-Pro-Api venue/). */
export type Line = { label: string; amount: number };

const cents = (n: number) => Math.round(n * 100) / 100;
export const UNIT_HOURS: Record<VenueSpace['unit'], number> = { hour: 1, 'half day': 4, day: 8 };
const minutesOf = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const plural = (n: number, word: string) => `${n} ${n === 1 ? word : `${word}s`}`;

/** The package, its extra guests (over the ones included) and the add-ons picked. */
export function partyLines(p: VenuePackage, guests: number, addons: string[]): Line[] {
  const extra = Math.max(0, guests - p.guestsMin);
  return [
    { label: p.name, amount: p.price },
    ...(extra && p.extraGuest ? [{ label: `${plural(extra, 'extra guest')} × ${bookingMoney(p.extraGuest)}`, amount: cents(extra * p.extraGuest) }] : []),
    ...p.addons.filter((a) => addons.includes(a.name)).map((a) => ({ label: a.per === 'guest' ? `${a.name} × ${guests}` : a.name, amount: cents(a.per === 'guest' ? a.price * guests : a.price) })),
  ];
}
/** A space by its own unit: part of a half day or a day counts as one. */
export function rentalLines(s: VenueSpace, hours: number): Line[] {
  const units = Math.ceil(hours / UNIT_HOURS[s.unit]);
  return [{ label: `${bookingMoney(s.rate)} × ${plural(units, s.unit)}`, amount: cents(units * s.rate) }];
}
export const sumOf = (lines: Line[]) => cents(lines.reduce((n, l) => n + l.amount, 0));

/** The hours a space can be asked for: from one to its whole open day. */
export const hoursOffered = (s: VenueSpace) => Array.from({ length: Math.max(1, Math.min(16, Math.floor((minutesOf(s.closes) - minutesOf(s.opens)) / 60))) }, (_, i) => i + 1);

export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** The next days offered as chips: the days a package runs (every day for a space), from tomorrow. */
export function nextDays(today: string, runs: number[] | null, count = 4): string[] {
  const out: string[] = [];
  for (let i = 1; out.length < count && i <= 60; i++) {
    const day = addDays(today, i);
    if (!runs || runs.includes(new Date(`${day}T00:00:00Z`).getUTCDay())) out.push(day);
  }
  return out;
}
export const todayEt = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
/** "Sat, Dec 19" */
export const dayText = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
/** "10 am", "1:30 pm" */
export function clockText(t: string) {
  const m = minutesOf(t);
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}
