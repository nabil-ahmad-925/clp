'use client';

import { useEffect, useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import Builder from '../builder/Builder';
import type { BuilderFinish } from '../builder/BuilderBody';
import { countsFor, fitFor, priceFor } from '../builder/engine/model';
import { forItem } from '../builder/engine/sel';
import { useBuilderSave } from '../builder/useBuilderSave';
import type { StudioData } from '../studio/engine/types';
import { ago } from '../studio/panels/MyDesigns';
import type { StudioBrand } from '../useStudio';
import { loadLibraryFonts } from '../studio/libraryFonts';
import { studioData } from './studioPayload';

/**
 * An item's product builder on its page (the design's builder mode): the item's studio data says whether it has a
 * live builder (or is quote only while its builder is a draft). The builder opens from the card (or ?studio= in the
 * link); finishing puts its sizes on the page, marks the design in use and brings the page to its one button.
 */
export function useItemBuilder({ item, brand, setQty, studioAt }: { item: WsItem; brand: StudioBrand; setQty: (q: Record<string, string>) => void; studioAt: string }) {
  const [data, setData] = useState<StudioData | null>(null);
  // Couldn't load (the API down): the studio may open and say so with its own Try Again; this keeps trying behind it
  // (a little longer each time) so a builder item still turns into its builder once the API answers.
  const [failed, setFailed] = useState(0);
  useEffect(() => {
    let live = true;
    const t = setTimeout(
      () =>
        studioData(item.id).then(
          (d) => live && (setData(d), setFailed(0), void loadLibraryFonts(d.library.fonts)),
          () => live && setFailed((n) => n + 1),
        ),
      failed ? Math.min(30_000, 3000 * failed) : 0,
    );
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [item.id, failed]);
  const mode = data?.mode ?? 'studio';
  const on = mode === 'builder' && Boolean(data?.builder);
  const save = useBuilderSave(item, brand.partner, `${item.name} design`, on);
  const [open, setOpen] = useState(Boolean(studioAt));
  const [inUse, setInUse] = useState(Boolean(studioAt));
  const [next, setNext] = useState('');
  const T = on && data?.builder ? forItem(data.builder, item.sizes) : null;
  const finish = ({ doc, T: t }: BuilderFinish) => {
    void save.flush();
    setOpen(false);
    setInUse(true);
    const counts = countsFor(t, fitFor(t, doc.sel));
    if (Object.keys(counts).length) setQty(Object.fromEntries(Object.entries(counts).map(([z, n]) => [z, String(n)])));
    setNext('Your design is ready. Check the sizes and delivery details, then request your quote.');
    setTimeout(() => document.getElementById('ws-quote')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  };
  const node = open && on && data ? <Builder item={item} data={data} brand={brand} save={save} onFinish={finish} onClose={() => (void save.flush(), setOpen(false))} /> : null;
  const used = inUse && Boolean(save.doc) && Boolean(T);
  const price = used && T && save.doc ? priceFor(T, fitFor(T, save.doc.sel), item, save.doc.ups) : null;
  // Made to measure: the collection window comes before the proof in the dates (none once the team is locked).
  const measureDays = on && data?.measure ? (save.doc?.sel.mt?.locked ? 0 : (data.measure.win ?? 5)) : 0;
  return {
    data,
    /** Couldn't load yet (the API down): it's still trying. */
    failed: failed > 0 && !data,
    mode,
    on,
    T,
    save,
    node,
    used,
    price,
    measureDays,
    next,
    savedAgo: save.saved ? ago(save.saved) : '',
    open: () => setOpen(true),
    reset: () => (save.clear(), setInUse(false), setNext('')),
  };
}
export type ItemBuilder = ReturnType<typeof useItemBuilder>;
