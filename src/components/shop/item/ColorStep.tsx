'use client';

import type { WsItem } from '@/content/wholesale';
import { FabricSwatch } from '../WsPhotos';
import w from '../wholesale.module.css';

/** Step 1, Item Color: the fabric swatch and each color (a medal's metals). */
export default function ColorStep({ item, palette, color, pick }: { item: WsItem; palette: [string, string][]; color: string; pick: (c: string) => void }) {
  return (
    <div className={w.step}>
      <span className={w.stepHead}>
        <span className={w.stepN}>1</span>
        <strong>Item Color</strong>
      </span>
      <div className={w.colorChips}>
        <FabricSwatch item={item} />
        {palette.map(([c, name]) => (
          <button key={c} type="button" className={w.colorChip} aria-pressed={color === c} onClick={() => pick(c)}>
            <span style={{ background: c }} />
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
