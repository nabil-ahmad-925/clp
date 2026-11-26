'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PartnerApiError } from '@/content/partnerPages';
import { addressFromPlace, addressProblem, cleanAddress, myAddresses, saveAddress, type Address, type AddressBook } from '@/content/address';

export type DeliveryAddressState = ReturnType<typeof useDeliveryAddress>;

/**
 * A request's delivery address: a guest types it (started from the shop's "where it ships"); a signed-in client picks
 * one of their saved addresses or types a new one, saved to their account after the request goes when they ask.
 */
/** The saved address that is this one (same street and ZIP), else 'new'. */
const choiceFor = (b: AddressBook, a: Address) =>
  b.addresses.find((x) => x.line1.trim().toLowerCase() === a.line1.trim().toLowerCase() && x.postalCode.trim() === a.postalCode.trim())?.id ?? 'new';

export function useDeliveryAddress(signedIn: boolean, place = '') {
  const [book, setBook] = useState<AddressBook | null>(null);
  // An address to start from (a reorder's) that came before their saved addresses: picked once they load.
  const wanted = useRef<Address | null>(null);
  // Their saved addresses as last read (for `use`, which can run from a callback made before they loaded).
  const loaded = useRef<AddressBook | null>(null);
  const [choice, setChoice] = useState<string>('new');
  const [draft, setDraft] = useState<Address>(() => addressFromPlace(place));
  const [save, setSave] = useState(true);
  const [label, setLabel] = useState('');
  const [tried, setTried] = useState(false);
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    myAddresses().then(
      (b) => {
        if (!live) return;
        setBook(b);
        loaded.current = b;
        if (wanted.current) setChoice(choiceFor(b, wanted.current));
        else if (b.addresses.length) setChoice((c) => (c === 'new' ? b.addresses[0].id : c));
        wanted.current = null;
      },
      () => live && setBook({ addresses: [], version: '' }),
    );
    return () => {
      live = false;
    };
  }, [signedIn]);
  // Signed out (or before their list loads): no saved addresses.
  const shown = signedIn ? book : null;
  const saved = shown?.addresses.find((x) => x.id === choice);
  const address: Address = saved ?? draft;
  const problem = saved ? '' : addressProblem(draft);

  /** The address to send, or null (and its problem shown) when it isn't complete. */
  const check = useCallback((): Address | null => {
    setTried(true);
    return problem ? null : cleanAddress(address);
  }, [problem, address]);

  /** Starts from this address (a reorder's): their saved one when it's the same, else typed in as a new one. */
  const use = useCallback(
    (a: Address) => {
      setDraft({ ...a });
      if (loaded.current) setChoice(choiceFor(loaded.current, a));
      else {
        wanted.current = a;
        setChoice('new');
      }
    },
    [],
  );

  /** After the request went: a new address they asked to keep goes on their account (never failing the request). */
  const keep = useCallback(async () => {
    if (!signedIn || saved || !save || !book) return;
    try {
      setBook(await saveAddress(book, draft, label));
    } catch (err) {
      // Changed on another device first: read them again and add it once more.
      if (err instanceof PartnerApiError && err.code === 'ADDRESSES_CHANGED') setBook(await saveAddress(await myAddresses(), draft, label).catch(() => book));
    }
  }, [signedIn, saved, save, book, draft, label]);

  return { signedIn, book: shown, choice, setChoice, draft, setDraft, save, setSave, label, setLabel, problem: tried ? problem : '', check, keep, use };
}
