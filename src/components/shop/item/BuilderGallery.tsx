'use client';

import { useState } from 'react';
import type { StudioData } from '../studio/engine/types';
import { defaultsFor, drawFor, fitFor } from '../builder/engine/model';
import { fontCssOf } from '../builder/jacket/fonts';
import type { BuilderDef } from '../builder/types';
import type { BuilderDoc } from '../builder/useBuilderState';
import c from './builderCard.module.css';

/** The item's pictures for a product builder (the design's bdPage gallery): front and back, in their saved design. */
export default function BuilderGallery({ T, data, draft, save }: { T: BuilderDef; data: StudioData; draft: BuilderDoc | null; save: React.ReactNode }) {
  const [side, setSide] = useState<'front' | 'back'>('front');
  const sel = draft && draft.tid === T.id ? fitFor(T, draft.sel) : defaultsFor(T);
  const draw = (s: 'front' | 'back', uid: string) => drawFor(T, sel, s, { fontCss: fontCssOf(data.library.fonts), graphics: data.library.graphics, ups: draft?.ups ?? [], uid, fonts: data.library.fonts });
  return (
    <div className={c.gal}>
      <div className={c.main} data-nozoom>
        <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: draw(side, 'gm') }} />
        {save}
      </div>
      <div className={c.thumbs}>
        {(['front', 'back'] as const).map((x) => (
          <button key={x} type="button" aria-pressed={side === x} aria-label={x === 'front' ? 'Front view' : 'Back view'} onClick={() => setSide(x)} dangerouslySetInnerHTML={{ __html: draw(x, `gt${x}`) }} />
        ))}
      </div>
      <p className={c.note}>Shown with {draft ? 'your saved design' : 'the default design'}. You get a final proof before anything is made.</p>
    </div>
  );
}
