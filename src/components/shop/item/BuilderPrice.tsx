'use client';

import { money, type WsItem } from '@/content/wholesale';
import { unitOf } from '../builder/engine/model';
import type { BuilderDef } from '../builder/types';
import c from './builderCard.module.css';

/** A product builder's price on the page (the design's bd-from): from the one-piece price, updating as they build. */
export default function BuilderPrice({ item, T, partner }: { item: WsItem; T: BuilderDef | null; partner: boolean }) {
  const unit = T ? unitOf(T) : 'piece';
  return (
    <div className={c.from}>
      {partner ? <b>From {money(item.price)}</b> : <b>Partner pricing</b>}
      <span>{partner ? `per ${unit} · the price updates as you build` : 'Request a quote and we reply within 1 business day'}</span>
    </div>
  );
}
