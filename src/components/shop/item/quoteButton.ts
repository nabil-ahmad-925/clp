import { handlerOf, type WsItem } from '@/content/wholesale';

/**
 * The item page's one button: Request a Quote, for everyone (guests and partners). It waits for the minimum
 * quantity, and the line under it says what happens next. Pure.
 */
export function quoteButton(item: WsItem, o: { enough: boolean; partner: boolean; art: boolean; pending: boolean; over: boolean }) {
  const label = o.enough ? 'Request a Quote' : `Add at Least ${item.min} to Request a Quote`;
  const who = handlerOf(item);
  let fine = `Quoted by ${who} within 2 business days. We send a free proof before anything is made.`;
  if (!o.art) fine = `No logo yet? Our designers can make a proof from your notes. Quoted by ${who} within 2 business days.`;
  else if (o.pending) fine = `New artwork is checked with your quote. Quoted by ${who} within 2 business days.`;
  else if (o.over) fine = `More than we have in stock: we quote the rest. Quoted by ${who} within 2 business days.`;
  else if (item.stock === 'mto') fine = `Made to order. Quoted by ${who} within 2 business days.`;
  if (!o.partner) fine += ' Partners get pricing, mockups and online ordering.';
  return { label, ready: o.enough, fine };
}
