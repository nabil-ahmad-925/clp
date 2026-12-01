'use client';

import { useState } from 'react';
import { fetchConsent, saveConsent, type ConsentChange } from '@/content/member';
import { useMemberLoad } from '../useMemberLoad';

/** Which switch a change is (one at a time can be saving). */
export const changeKey = (c: ConsentChange) => ('partnerId' in c ? `partner:${c.partnerId}` : `clp:${c.clp}`);

/**
 * Contact & Consent's state: the member's switches from the API, and flipping one. Each flip saves at once; the page
 * then shows the API's answer (never a guess), and a failed save keeps the switch as it was.
 */
export function useConsent() {
  const { data, setData, error, retry } = useMemberLoad(fetchConsent);
  const [saving, setSaving] = useState('');

  /** Saves one switch; resolves to an error message, or '' when it went through. */
  const flip = async (change: ConsentChange): Promise<string> => {
    setSaving(changeKey(change));
    try {
      setData(await saveConsent(change));
      return '';
    } catch (err) {
      return err instanceof Error ? err.message : 'Couldn’t save. Try again.';
    } finally {
      setSaving('');
    }
  };
  return { data, error, saving, load: retry, flip };
}
