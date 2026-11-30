'use client';

import Link from 'next/link';
import { shopHref } from '@/content/storefront';
import { money, type WsItem } from '@/content/wholesale';
import { priceHidden } from '@/content/wsItemFields';
import type { BagLine } from '@/content/wsBag';
import ItemThumb from './ItemThumb';
import { k } from './k';

/** How many the drawer suggests. */
const MAX = 3;

/**
 * The items CLP pairs with what's in the list (each item's Related), not in it yet, still in the catalog. Pure.
 */
export function alsoAdd(bag: BagLine[], items: WsItem[]) {
  const inBag = new Set(bag.map((l) => l.itemId));
  const byId = new Map(items.map((i) => [i.id, i]));
  const ids = [...new Set(bag.flatMap((l) => byId.get(l.itemId)?.related ?? []))].filter((id) => !inBag.has(id));
  return ids
    .map((id) => byId.get(id))
    .filter((i): i is WsItem => Boolean(i))
    .slice(0, MAX);
}

/** Teams also add (the design's qbg-x2): each suggestion opens its page. A guest's, and quoted items, say so. */
export default function TeamsAlsoAdd({ bag, items, guest, close }: { bag: BagLine[]; items: WsItem[]; guest: boolean; close: () => void }) {
  const xs = alsoAdd(bag, items);
  if (!xs.length) return null;
  return (
    <div className={k('qbg-x2')}>
      <b>Teams Also Add</b>
      {xs.map((x) => {
        return (
          <Link key={x.id} href={shopHref({ view: 'bulk', item: x.id })} onClick={close}>
            <span className={k('im')}>
              <ItemThumb item={x} color={x.colors[0] ?? ''} />
            </span>
            <span className={k('t')}>
              <b>{x.name}</b>
              <em>{guest || priceHidden(x) || !(x.price > 0) ? 'Request a quote' : `From ${money(x.price)}/ea`}</em>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
