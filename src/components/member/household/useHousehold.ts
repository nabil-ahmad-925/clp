'use client';

import { fetchHousehold, saveHousehold, type Household } from '@/content/member';
import { PartnerApiError } from '@/content/partnerPages';
import { useMemberLoad } from '../useMemberLoad';

/**
 * Household & Guardians' state: the household from the API and saving it whole over the version read. When another
 * device saved first, the page reloads the new one and says so (nothing is overwritten).
 */
export function useHousehold() {
  const { data, setData, error, retry } = useMemberLoad(fetchHousehold);
  /** Saves `next`; resolves to an error message, or '' when it went through. */
  const save = async (next: Household): Promise<string> => {
    if (!data) return 'Your household is still loading.';
    try {
      setData(await saveHousehold(next, data.version));
      return '';
    } catch (err) {
      if (err instanceof PartnerApiError && err.code === 'HOUSEHOLD_CHANGED') {
        setData(await fetchHousehold().catch(() => data));
        return 'Your household changed on another device. Here’s the latest: make your change again.';
      }
      return err instanceof Error ? err.message : 'Couldn’t save. Try again.';
    }
  };
  return { data, error, retry, save };
}

/** A kid's age this year, from their birth year. */
export const ageOf = (born: number) => new Date().getFullYear() - born;
