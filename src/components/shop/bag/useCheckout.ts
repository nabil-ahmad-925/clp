'use client';

import { useState } from 'react';
import type { BulkRequest } from '@/content/bulk';
import type { WsItem } from '@/content/wholesale';
import { allQuote, bagTotals, tooOld, type BagLine } from '@/content/wsBag';
import { isoDay } from '@/content/wsArrival';
import { useDeliveryAddress } from '../useDeliveryAddress';
import type { StudioBrand } from '../useStudio';
import { dayWords, lateFor, shipOptions, type ShipKey } from './shipping';
import { useBagSend, type Who } from './useBagSend';
import { SPLIT_WORDS, useSplit } from './split';

/**
 * Checkout's state (the design's coS / ckNext / ckSubmit): the step open (a guest starts at Contact & team, a partner
 * at Delivery: their account is step 1, done), each step checked before the next, then everything sent.
 */
export type Pay = 'invoice' | 'card' | 'po';
export const PAY: [Pay, string, string][] = [
  ['invoice', 'Invoice · Net 30', 'Billed after your proof is approved'],
  ['card', 'Pay by card', 'Charged when you approve your proof, not before'],
  ['po', 'Purchase order', 'Add your PO number and we invoice against it'],
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function useCheckout(bag: BagLine[], items: (id: string) => WsItem | undefined, studio: StudioBrand, place: string, onSent: (r: BulkRequest) => void) {
  const partner = studio.partner;
  const guest = !partner;
  const [step, setStep] = useState(guest ? 0 : 1);
  const [who, setWhoRaw] = useState<Who>({ name: studio.user?.name ?? '', organization: '', email: studio.user?.email ?? '', phone: '', type: '' });
  const delivery = useDeliveryAddress(Boolean(studio.user), place);
  const [inHands, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [ship, setShip] = useState<ShipKey>('std');
  const [pay, setPay] = useState<Pay>('invoice');
  const [po, setPoRaw] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  // Typing in a field clears its error (the design's ckSet).
  const clear = (...keys: string[]) => setErr((e) => (keys.some((x) => e[x]) ? Object.fromEntries(Object.entries(e).filter(([x]) => !keys.includes(x))) : e));
  const setWho = (w: Who) => (setWhoRaw(w), clear('name', 'email', 'org'));
  const setInHands = (v: string) => (setDate(v), clear('date'));
  const setPo = (v: string) => (setPoRaw(v), clear('po'));
  const s = useBagSend(partner, onSent);
  const split = useSplit();
  const saved = delivery.book?.addresses.find((x) => x.id === delivery.choice);
  const zip = (saved ?? delivery.draft).postalCode || place;
  const lineItems = bag.map((l) => items(l.itemId)).filter((i): i is WsItem => Boolean(i));
  const options = shipOptions(lineItems, zip);
  const chosen = options.find((o) => o.k === ship);
  const t = bagTotals(bag, guest);
  const quoteOnly = allQuote(bag, guest);
  const old = guest ? bag.filter((l) => tooOld(l)) : [];

  const check = (i: number) => {
    const e: Record<string, string> = {};
    if (i === 0) {
      if (!who.name.trim()) e.name = 'Add your name';
      if (!EMAIL.test(who.email.trim())) e.email = who.email.trim() ? 'Check the email address' : 'Add your email';
      if (!who.organization.trim()) e.org = 'Add your team, school or company';
    }
    if (i === 1) {
      if (!delivery.check()) e.addr = 'Enter the full delivery address with its ZIP code';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(inHands)) e.date = 'Add your in-hands date so we can plan production around it';
      else if (inHands < isoDay(new Date())) e.date = 'Pick an in-hands date from today on';
    }
    if (i === 3 && !quoteOnly && pay === 'po' && !po.trim()) e.po = 'Add your PO number';
    setErr(e);
    return !Object.keys(e).length;
  };
  const next = () => check(step) && setStep(step + 1);
  const submit = async () => {
    s.setError('');
    if (old.length) return s.setError(`Open ${old[0].view.name} and add it again first: its pictures expired.`);
    for (const i of guest ? [0, 1, 3] : [1, 3]) {
      if (!check(i)) return setStep(i === 3 ? 3 : i);
    }
    const address = delivery.check();
    if (!address) return setStep(1);
    const payWords = quoteOnly ? '' : pay === 'po' ? `Purchase order ${po.trim()}` : (PAY.find((p) => p[0] === pay)?.[1] ?? '');
    const shipWords = `${chosen?.name ?? 'Standard'} (${chosen?.at ? `arrives by ${dayWords(chosen.at)}` : 'date on the quote'})${bag.length > 1 ? ` · ${SPLIT_WORDS[split]}` : ''}`;
    if (await s.send(bag, { who, address, inHands, notes, ship: shipWords, pay: payWords, split })) void delivery.keep();
  };
  return { guest, partner, step, setStep, who, setWho, delivery, inHands, setInHands, notes, setNotes, ship, setShip, pay, setPay, po, setPo, err, options, chosen, late: lateFor(chosen, inHands), t, quoteOnly, next, submit, s };
}
export type CheckoutState = ReturnType<typeof useCheckout>;
