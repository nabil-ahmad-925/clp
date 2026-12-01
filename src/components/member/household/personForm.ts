import type { Household, HouseholdAdult, HouseholdKid } from '@/content/member';

/** Who the pop-up adds or edits: a kid, another guardian, or an adult approved for pickup. */
export type PersonKind = 'kid' | 'guardian' | 'pickup';
export type PersonForm = { kind: PersonKind; id: string; name: string; born: string; note: string; relation: string; email: string; phone: string; payShare: string; kids: string[]; vehicle: string };

export const emptyForm = (kind: PersonKind): PersonForm => ({ kind, id: '', name: '', born: '', note: '', relation: '', email: '', phone: '', payShare: '', kids: [], vehicle: '' });

export const formOfKid = (k: HouseholdKid): PersonForm => ({ ...emptyForm('kid'), id: k.id, name: k.name, born: String(k.born), note: k.note ?? '' });
export const formOfAdult = (a: HouseholdAdult): PersonForm => ({
  ...emptyForm(a.role),
  id: a.id,
  name: a.name,
  relation: a.relation ?? '',
  email: a.email ?? '',
  phone: a.phone ?? '',
  payShare: a.payShare === undefined ? '' : String(a.payShare),
  kids: a.kids ?? [],
  vehicle: a.vehicle ?? '',
});

/** What's missing before it can be saved (the API checks everything again). */
export function missingIn(f: PersonForm): string {
  if (!f.name.trim()) return f.kind === 'kid' ? 'Add the child’s name.' : 'Add the adult’s name.';
  if (f.kind === 'kid' && !/^\d{4}$/.test(f.born.trim())) return 'Add the year they were born.';
  if (f.kind === 'pickup' && !f.kids.length) return 'Pick who they may pick up.';
  return '';
}

/** The household with this person added or changed (a new one gets its id from the API). */
export function withPerson(h: Household, f: PersonForm): Household {
  if (f.kind === 'kid') {
    const kid: HouseholdKid = { id: f.id || `new-${Date.now()}`, name: f.name.trim(), born: Number(f.born), note: f.note.trim() || undefined };
    return { ...h, kids: f.id ? h.kids.map((k) => (k.id === f.id ? kid : k)) : [...h.kids, kid] };
  }
  const adult: HouseholdAdult = {
    id: f.id || `new-${Date.now()}`,
    role: f.kind,
    name: f.name.trim(),
    relation: f.relation.trim() || undefined,
    email: f.email.trim() || undefined,
    phone: f.phone.trim() || undefined,
    ...(f.kind === 'pickup' ? { kids: f.kids, vehicle: f.vehicle.trim() || undefined } : {}),
    ...(f.kind === 'guardian' && f.payShare.trim() !== '' ? { payShare: Number(f.payShare) } : {}),
  };
  return { ...h, adults: f.id ? h.adults.map((a) => (a.id === f.id ? adult : a)) : [...h.adults, adult] };
}

/** The household without this person (a kid also leaves every pickup's list). */
export function withoutPerson(h: Household, f: PersonForm): Household {
  if (f.kind !== 'kid') return { ...h, adults: h.adults.filter((a) => a.id !== f.id) };
  return { kids: h.kids.filter((k) => k.id !== f.id), adults: h.adults.map((a) => (a.kids ? { ...a, kids: a.kids.filter((id) => id !== f.id) } : a)).filter((a) => a.role !== 'pickup' || (a.kids?.length ?? 0) > 0) };
}
