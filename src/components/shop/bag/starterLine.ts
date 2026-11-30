import { colorFor, type WsItem } from '@/content/wholesale';
import { colorName } from '@/content/wsColors';
import { colorPhotoOf } from '@/content/wsStock';
import { lineKey, type BagLine } from '@/content/wsBag';

/**
 * A starter line of Quote requests (the design's qvAdd and "Add all to quote"): the item at its minimum, in the color
 * picked (else its first), with no sizes or artwork yet. CLP confirms the sizes on the proof and its designers help
 * with the art, so it goes as a quote (checkout sends it with sizes confirmed on the proof). Its picture: CLP's photo
 * of that color, else the drawer draws the item. Pure.
 */
const https = (u: string | undefined) => (u && /^https:\/\//.test(u) ? u : '');

export function starterLine(item: WsItem, color = '', at = new Date()): BagLine {
  const hex = color || colorFor(item, '');
  const name = hex ? colorName(hex) : '';
  const q = item.min;
  return {
    key: lineKey(),
    itemId: item.id,
    kind: 'quote',
    at: at.toISOString(),
    view: { name: item.name, brand: item.brand, color: /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '', colorName: name, total: q, sizes: '', art: '', estimate: null, mockup: https(colorPhotoOf(item, hex)), lead: item.lead },
    input: {
      itemId: item.id,
      kind: 'quote',
      styles: [],
      qty: q,
      priorities: [],
      mode: 'logo',
      brief: `${item.name} (${item.brand})${name ? ` · ${name}` : ''} · ${q} pieces to start (sizes and artwork to confirm with CLP)`.slice(0, 2000),
      // The color asked for (the API checks the item offers it).
      design: hex ? ({ base: hex } as BagLine['input']['design']) : null,
    },
  };
}

/** The items not in the list yet, as starter lines (a folder's Add All to Quote). */
export const startersFor = (items: WsItem[], bag: BagLine[], room: number) =>
  items
    .filter((i) => !bag.some((l) => l.itemId === i.id))
    .slice(0, Math.max(0, room))
    .map((i) => starterLine(i));
