'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { shopHref } from '@/content/storefront';
import { colorsOf, METALS, SHAPES, type WsItem } from '@/content/wholesale';
import Studio from '../studio/Studio';
import type { Finish } from '../studio/StudioBody';
import type { StudioSave } from '../studio/useStudioSave';
import type { Tool } from '../studio/useStudioState';
import type { StudioBrand } from '../useStudio';
import type { Wholesale } from '../wholesaleStore';
import { changeBag, openBag, readBag } from '../bag/bagStore';
import { studioLine } from '../bag/studioLine';
import { MAX_BAG } from '@/content/wsBag';

/**
 * The design studio on an item's page: opened by Design in Studio (or ?studio= in the link: another item's design
 * carried over, or a saved design opened), it starts in the item's color with its quantities. Finishing closes it
 * and brings the page to its order box: the roster's sizes (or the studio's quantity) fill the page's when it has
 * none, and the box says what's next; the page then sends the studio design instead of its simple logo. Add to Order
 * puts the design (mockups uploaded, the studio's price) in Quote requests and opens them (bag/studioLine.ts).
 * Products › Edit and My designs › Open go to that item's page with the studio.
 */
// 'auto': the item's own first tool (Templates on a full-wrap item, else Brand).
const TOOL: Record<string, Tool | 'auto'> = { edit: 'auto', text: 'text', gfx: 'graphics', roster: 'roster', upload: 'uploads', brand: 'brand', templates: 'layouts', layers: 'auto', check: 'auto' };
const NEXT = { use: 'Your studio design is on this page. Pick sizes, then request a quote.', quote: 'Your studio design is ready. Check the sizes and delivery details, then request your quote.' };

/** `blocked`: the item is made in its product builder (or quote only), or that isn't known yet: no studio. */
type In = { item: WsItem; all: WsItem[]; ws: Wholesale; brand: StudioBrand; save: StudioSave; color: string; sizes: string[]; typed: Record<string, string>; setQty: (q: Record<string, string>) => void; studioAt: string; blocked: boolean };

export function useItemStudio({ item, all, ws, brand, save, color, sizes, typed, setQty, studioAt, blocked }: In) {
  const router = useRouter();
  const [open, setOpen] = useState<false | Tool | 'auto'>(studioAt ? 'auto' : false);
  const [next, setNext] = useState('');
  // The studio design is this page's design once they finish in the studio (or opened it from a link to it).
  const [inUse, setInUse] = useState(Boolean(studioAt));
  const by = Object.fromEntries(Object.entries(typed).map(([z, n]) => [z, Number(n) || 0]).filter(([, n]) => Number(n) > 0)) as Record<string, number>;
  const tot = Object.values(by).reduce((a, b) => a + b, 0);
  const fillPage = (b: Record<string, number>) => setQty(Object.fromEntries(Object.entries(b).map(([z, n]) => [z, String(n)])));
  const order = async ({ doc, c, price }: Finish) => {
    if (readBag().length >= MAX_BAG) throw new Error(`Quote requests hold ${MAX_BAG} items. Check out or remove some first.`);
    await save.flush();
    const palette = SHAPES[item.shape].fixed ? METALS : colorsOf(item);
    const colorName = palette.find(([x]) => x.toLowerCase() === doc.color.toLowerCase())?.[1] ?? doc.color;
    // A locked roster sets the sizes; else the quantity, its sizes confirmed on the proof.
    const sizes = c.rc?.tot && doc.doc.roster.locked ? c.rc.by : {};
    const line = await studioLine({ item, doc, price, partner: brand.partner, colorName, sizes, asset: ws.asset });
    await changeBag((b) => [...b, line]);
    setOpen(false);
    openBag();
  };
  const finish = (f: Finish) => {
    if (f.go === 'order') return order(f);
    const { go, doc, c } = f;
    void save.flush();
    setOpen(false);
    setInUse(true);
    if (c.rc?.tot) fillPage(c.rc.by);
    else if (!tot) setQty({ [sizes.includes('M') ? 'M' : (sizes[0] ?? 'Qty')]: String(doc.qty) });
    setNext(NEXT[go]);
    setTimeout(() => document.getElementById('ws-quote')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  };
  const to = (itemId: string, key: string) => router.push(shopHref({ view: 'bulk', item: itemId, studio: key || '1' }));
  const node = open && !blocked ? (
    <Studio
      item={item}
      all={all}
      ws={ws}
      brand={brand}
      save={save}
      start={{ color, qty: tot || item.min, tool: open === 'auto' ? undefined : open }}
      page={{ by, tot }}
      fillPage={fillPage}
      onFinish={finish}
      onClose={() => (void save.flush(), setOpen(false))}
      onSwitch={(it) => to(it.id, '')}
      onOpen={(itemId, key) => (itemId === item.id ? setOpen(false) : to(itemId, brand.partner ? key : ''))}
    />
  ) : null;
  return { node, open: (tool = 'edit') => setOpen(TOOL[tool] ?? 'auto'), next, inUse, drop: () => (setInUse(false), setNext('')) };
}
