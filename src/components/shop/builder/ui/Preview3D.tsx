'use client';

import dynamic from 'next/dynamic';
import { site } from '@/content/site';
import type { BCtx } from '../ctx';
import { drawFor } from '../engine/model';
import { model3dOf } from '../view3d/names';
import { TENT_SVG } from '../view3d/tentFlat';
import { bx } from './cx';

/**
 * The 3D view in the builder's preview (the design's v3host in bdCenter): its model with the buyer's choices, the
 * partner's logo and name for the tent, and the 2D front and back for a browser without 3D. Loaded only when shown.
 */
const View3D = dynamic(() => import('../view3d/ui/View3D'), { ssr: false, loading: () => <div className={bx('sk')} style={{ position: 'absolute', inset: 0 }} /> });

export default function Preview3D({ c }: { c: BCtx }) {
  const type = model3dOf(c.T);
  if (!type) return null;
  const { st } = c;
  const flat = (type === 'tent' ? [TENT_SVG] : (['front', 'back'] as const).map((x) => drawFor(c.T, st.sel, x, { ...c.draw, uid: `fl${x}` }))).filter(Boolean);
  const slug = c.item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <View3D
        type={type}
        sel={st.sel}
        ctx={{ ups: st.ups, fonts: c.data.library.fonts, graphics: c.data.library.graphics, logo: c.brand.logo, partner: c.brand.name, clpLogo: { light: site.logo.light, dark: site.logo.dark } }}
        title={c.item.name}
        file={`clp-${slug}-3d`}
        flat={flat.map((h, i) => (
          <span key={i} style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: h }} />
        ))}
        full={st.full}
        setFull={st.setFull}
        toast={c.toast}
      />
    </div>
  );
}
