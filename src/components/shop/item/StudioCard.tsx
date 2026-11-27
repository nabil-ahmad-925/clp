'use client';

import { useEffect, useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import type { WsAsset } from '@/content/wsDrawing';
import type { StudioDoc } from '@/content/wsStudio';
import { hidden } from '../studio/engine/art';
import type { StudioData } from '../studio/engine/types';
import { printedViews, studioData, viewMockup } from './studioPayload';
import c from './studioCard.module.css';

/**
 * The studio design in use on the item's page (step 2, in place of Add Your Logo): each view that prints on the item,
 * what's on it, Edit in Studio, and Use a Simple Logo Instead (the studio design stays in My designs).
 */
export default function StudioCard({ item, doc, asset, onEdit, onDrop }: { item: WsItem; doc: StudioDoc; asset: (id: string) => WsAsset | undefined; onEdit: () => void; onDrop: () => void }) {
  const [data, setData] = useState<StudioData | null>(null);
  useEffect(() => {
    let live = true;
    studioData(item.id).then((d) => live && setData(d), () => {});
    return () => {
      live = false;
    };
  }, [item.id]);
  const views = data ? printedViews(data, doc) : [];
  const n = Object.values(doc.doc.els).flat().filter((e) => !hidden(e) && e.k !== 'tpl').length;
  const meth = data?.library.methods[doc.look.meth]?.name ?? '';
  const players = doc.doc.roster.rows.length;
  return (
    <div className={c.card}>
      <span className={c.head}>
        <strong>Designed in the studio</strong>
        <span>
          {doc.name || `${item.name} design`} · {n} {n === 1 ? 'layer' : 'layers'}
          {meth ? ` · ${meth}` : ''}
          {players ? ` · names & numbers for ${players} players${doc.doc.roster.locked ? ' (locked)' : ''}` : ''}. It goes with your request, and we send a proof before anything is made.
        </span>
      </span>
      <div className={c.pics}>
        {data
          ? views.map((v) => (
              <span key={v.id} className={c.pic}>
                <span role="img" aria-label={`${v.name} mockup`} dangerouslySetInnerHTML={{ __html: viewMockup(item, data, doc, v, asset) }} />
                {v.name}
              </span>
            ))
          : [0, 1].map((i) => <span key={i} className={c.skel} aria-hidden />)}
      </div>
      <div className={c.btns}>
        <button type="button" onClick={onEdit}>
          Edit in Studio
        </button>
        <button type="button" onClick={onDrop}>
          Use a Simple Logo Instead
        </button>
      </div>
    </div>
  );
}
