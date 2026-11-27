'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { WsItem } from '@/content/wholesale';
import type { StudioData } from '../studio/engine/types';
import type { StudioBrand } from '../useStudio';
import s from './builder.module.css';
import BuilderBody, { type BuilderFinish } from './BuilderBody';
import { forItem } from './engine/sel';
import { bx } from './ui/cx';
import type { BuilderSave } from './useBuilderSave';

/**
 * The product builder, full screen over the item's page: a skeleton while the partner's saved design loads, then the
 * builder for this item (its sizes are the item's). The page under it holds still.
 */
type Props = { item: WsItem; data: StudioData; brand: StudioBrand; save: BuilderSave; onFinish: (f: BuilderFinish) => void; onClose: () => void };

export default function Builder(p: Props) {
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => void (document.body.style.overflow = was);
  }, []);
  if (typeof document === 'undefined' || !p.data.builder) return null;
  const T = forItem(p.data.builder, p.item.sizes);
  return createPortal(
    p.save.loading ? (
      <div className={s.root} role="dialog" aria-modal="true" aria-label={`Product builder · ${p.item.name}`} aria-busy="true">
        <div className={bx('bt')}>
          <span className={bx('ttl')}>
            <small>PRODUCT BUILDER</small>
            <b>{p.item.name}</b>
          </span>
        </div>
        <nav className={bx('bs')}>{[0, 1, 2, 3, 4].map((i) => <div key={i} className={bx('sk')} style={{ height: 44, marginBottom: 10 }} />)}</nav>
        <section className={bx('bc')}>
          <div className={bx('sk')} style={{ width: 'min(100%,520px)', aspectRatio: '400/420' }} />
        </section>
        <section className={bx('bp')}>
          <div style={{ padding: 24 }}>{[0, 1, 2].map((i) => <div key={i} className={bx('sk')} style={{ height: i ? 70 : 28, marginBottom: 12 }} />)}</div>
        </section>
      </div>
    ) : (
      <BuilderBody T={T} item={p.item} data={p.data} brand={p.brand} save={p.save} onFinish={p.onFinish} onClose={p.onClose} />
    ),
    document.body,
  );
}
