'use client';

import { useRef, useState } from 'react';
import type { Address } from '@/content/address';
import { createDesign, sendGuestQuote, type BulkRequest } from '@/content/bulk';
import { checkoutRef, type BagLine } from '@/content/wsBag';
import { changeBag } from './bagStore';
import type { Split } from './split';

/**
 * Checkout's send: each line goes as its own request (CLP's desk works one product at a time), several of them as one
 * order (`order`: the checkout's reference, which item, how it ships: content/bulkOrder.ts), so they get one quote and
 * one deposit. Every brief starts with the reference and the shipping, payment and delivery choices. One that fails
 * stops the rest: what went is out of the list, what didn't stays to send again (same reference).
 */
export type Who = { name: string; organization: string; email: string; phone: string; type: string };
export type Choices = { who: Who; address: Address; inHands: string; notes: string; ship: string; pay: string; split: Split };
export type Sent = { ref: string; items: BulkRequest[]; orders: boolean };

/** The checkout's lines at the top of a request's brief. Pure. */
export function checkoutBrief(ref: string, n: number, of: number, c: Choices, partner: boolean) {
  return [
    `Checkout ${ref} · item ${n} of ${of}`,
    `Shipping: ${c.ship}`,
    c.pay ? `Payment: ${c.pay}` : '',
    c.notes.trim() ? `Delivery notes: ${c.notes.trim()}` : '',
    !partner && (c.who.phone.trim() || c.who.type) ? [c.who.phone.trim() && `Phone: ${c.who.phone.trim()}`, c.who.type && `Team type: ${c.who.type}`].filter(Boolean).join(' · ') : '',
  ].filter(Boolean);
}

export function useBagSend(partner: boolean, onSent: (r: BulkRequest) => void) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState<Sent | null>(null);
  const part = useRef<{ ref: string; of: number; done: BulkRequest[] } | null>(null);
  const send = async (lines: BagLine[], c: Choices) => {
    setError('');
    part.current ??= { ref: checkoutRef(), of: lines.length, done: [] };
    const before = part.current.done.length;
    part.current.of = Math.max(part.current.of, before + lines.length);
    const { ref, of } = part.current;
    const contact = partner
      ? { name: '', organization: '', email: '', inHands: c.inHands, message: '', logoLink: '', address: c.address }
      : { name: c.who.name.trim(), organization: c.who.organization.trim(), email: c.who.email.trim(), inHands: c.inHands, message: c.notes.trim(), logoLink: '', address: c.address };
    for (const [i, line] of lines.entries()) {
      setBusy(`Sending ${i + 1} of ${lines.length}…`);
      const head = checkoutBrief(ref, before + i + 1, of, c, partner).join('\n');
      const brief = `${head}\n${line.input.brief ?? ''}`.slice(0, 2000);
      try {
        // No sizes: the quantity alone, its sizes confirmed on the proof (what the drawer tells them).
        const later = line.input.styles.length ? {} : { sizesLater: true };
        // Several items: one order (a checkout of one item is a request as before).
        const order = of > 1 ? { order: { ref, n: before + i + 1, of, ship: c.split } } : {};
        const r = await (partner ? createDesign : sendGuestQuote)({ ...line.input, ...later, ...order, kind: line.kind, brief, contact });
        part.current.done.push(r);
        onSent(r);
        await changeBag((bag) => bag.filter((x) => x.key !== line.key));
      } catch (err) {
        const why = err instanceof Error ? err.message : 'It couldn’t be sent.';
        const n = part.current.done.length;
        setError(n ? `${n} of ${of} sent. ${line.view.name}: ${why} The rest are still in your quote requests: send them again.` : `${line.view.name}: ${why}`);
        setBusy('');
        return false;
      }
    }
    setBusy('');
    setSent({ ref, items: part.current.done, orders: part.current.done.some((r) => r.kind === 'order') });
    part.current = null;
    return true;
  };
  return { send, busy, error, setError, sent };
}
