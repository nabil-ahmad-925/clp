'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { colorsOf, METALS, SHAPES, type WsItem } from '@/content/wholesale';
import Studio from '../studio/Studio';
import { useWholesale, useWholesaleCatalog } from '../wholesaleStore';
import { tellAdmin } from './previewKit';
import { PREVIEW_SAVE } from './previewSave';
import { usePreviewBrand } from './usePreviewBrand';

/**
 * /design-preview/ (the admin's Design library › Preview in Design Tool): the shop's design studio exactly as buyers get
 * it, with the library as it is now (what CLP turned off is gone), on ?item= or the catalog's first tee, as the partner
 * the admin picked. Nothing is kept or ordered: finishing says so, and closing hands back to the admin.
 */
const NOTHING_KEPT = 'Preview only · nothing is saved or ordered';

function firstItem(items: WsItem[], want: string) {
  return items.find((i) => i.id === want) ?? items.find((i) => i.shape === 'tee') ?? items[0] ?? null;
}

export default function StudioPreview() {
  const want = useSearchParams().get('item') ?? '';
  const cat = useWholesaleCatalog();
  const ws = useWholesale();
  const brand = usePreviewBrand();
  const [picked, setPicked] = useState('');
  const all = useMemo(() => cat.data?.items ?? [], [cat.data]);
  const item = firstItem(all, picked || want);
  const framed = typeof window !== 'undefined' && window.parent !== window;
  const close = () => (framed ? tellAdmin('close') : window.history.back());
  if (cat.failed) return <Note text="The catalog didn’t load." action={{ label: 'Try Again', run: cat.retry }} />;
  if (!cat.data) return <Note text="Opening the design tool…" />;
  if (!item) return <Note text="No product in the catalog uses the design tool yet." />;
  const color = (SHAPES[item.shape]?.fixed ? METALS : colorsOf(item))[0]?.[0] ?? '#111111';
  return (
    <>
      <Studio
        key={item.id}
        item={item}
        all={all}
        ws={ws}
        brand={brand}
        save={PREVIEW_SAVE}
        start={{ color, qty: Math.max(item.min, 24) }}
        page={{ by: {}, tot: 0 }}
        fillPage={() => {}}
        onFinish={() => Promise.reject(new Error(NOTHING_KEPT))}
        onClose={close}
        onSwitch={(it) => setPicked(it.id)}
        onOpen={() => {}}
        preview
      />
      <div role="status" style={BAR}>
        {brand.as ? `Previewing the design tool as ${brand.as.name} · close it to return` : framed ? 'Previewing the design tool · close it to return' : NOTHING_KEPT}
      </div>
    </>
  );
}

const BAR: React.CSSProperties = { position: 'fixed', left: '50%', bottom: 18, transform: 'translateX(-50%)', zIndex: 10001, background: '#111', color: '#fff', borderRadius: 8, padding: '9px 16px', font: "700 13px 'Open Sans', sans-serif", boxShadow: '0 6px 20px rgba(0,0,0,.25)', whiteSpace: 'nowrap', pointerEvents: 'none' };

function Note({ text, action }: { text: string; action?: { label: string; run: () => void } }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'grid', placeItems: 'center', background: '#EEECE7', font: "14px 'Open Sans', sans-serif", color: '#333' }} aria-busy={!action}>
      <div style={{ textAlign: 'center' }}>
        <p>{text}</p>
        {action && (
          <button type="button" onClick={action.run} style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #111', background: '#111', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}
