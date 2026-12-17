import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * A member's Household & Guardians (the API's /my/member/household): their kids, the other guardians and pickups.
 * Saved as a whole over the version read, so two devices never undo each other (409 HOUSEHOLD_CHANGED). The site adds
 * a kid from Moments, to tag them in photos; ids are the API's.
 */
export type HouseholdKid = { id: string; name: string; born: number; note?: string };
export type Household = { kids: HouseholdKid[]; adults: Record<string, unknown>[] };
type Saved = { household: Household; version: string };

const path = '/my/member/household';
export const fetchHousehold = () => partnerCall<Saved>(mfg(path));

/** Adds a kid to the household as it is now (read, then saved over that version); answers the new kid. */
export async function addKid(name: string, born: number): Promise<HouseholdKid> {
  const { household, version } = await fetchHousehold();
  const known = new Set(household.kids.map((k) => k.id));
  const saved = await partnerCall<Saved>(mfg(path), { method: 'PUT', body: JSON.stringify({ version, household: { ...household, kids: [...household.kids, { name, born }] } }) });
  return saved.household.kids.find((k) => !known.has(k.id)) ?? saved.household.kids[saved.household.kids.length - 1]!;
}
