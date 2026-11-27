'use client';

import type { WsItem } from '@/content/wholesale';
import w from '../wholesale.module.css';
import BuilderCard from './BuilderCard';
import c from './builderCard.module.css';
import type { ItemBuilder } from './useItemBuilder';

/**
 * Step 2, how it's designed (the design's design modes): its product builder's card, quote only while its builder is
 * a draft (files go in from the confirmation), or the studio design in use, else Add Your Logo.
 */
export default function DesignStep({ n, item, bld, partner, studioCard, logo }: { n: number; item: WsItem; bld: ItemBuilder; partner: boolean; studioCard: React.ReactNode; logo: React.ReactNode }) {
  const title = bld.on ? 'Your Design' : bld.mode === 'quote' ? 'Files for Your Quote' : 'Add Your Logo';
  return (
    <div className={w.step}>
      <span className={w.stepHead}>
        <span className={w.stepN}>{n}</span>
        <strong>{title}</strong>
      </span>
      {bld.on && bld.T ? (
        <BuilderCard item={item} T={bld.T} fonts={bld.data?.library.fonts ?? []} draft={bld.save.doc} saved={bld.savedAgo} inUse={bld.used} partner={partner} open={bld.open} reset={bld.reset} />
      ) : bld.mode === 'quote' ? (
        <p className={c.qo}>Our team designs this one with you. Send your quote request with a note, then add your logo, sketch or spec sheet from the confirmation (any file type). We quote within 1 business day.</p>
      ) : (
        (studioCard ?? logo)
      )}
    </div>
  );
}
