'use client';

import { ago } from '../../studio/panels/MyDesigns';
import { bx } from './cx';

/** The top bar (the design's bt): PRODUCT BUILDER and the item, whether it's saved, Request a Quote and close. */
export default function Top({ name, saved, error, quote, close }: { name: string; saved: number; error: string; quote: () => void; close: () => void }) {
  return (
    <div className={bx('bt')}>
      <span className={bx('ttl')}>
        <small>PRODUCT BUILDER</small>
        <b>{name}</b>
      </span>
      <span className={bx('sp')} />
      <span className={bx('svd')} role="status">
        {error ? (
          <span style={{ color: '#F3B4AC' }}>{error}</span>
        ) : (
          <>
            <i />
            {saved ? `Saved · ${ago(saved)}` : 'Saves as you go'}
          </>
        )}
      </span>
      <button type="button" className={bx('ol')} onClick={quote}>
        Request a Quote
      </button>
      <button type="button" className={bx('x')} onClick={close} aria-label="Save and close the builder">
        ×
      </button>
    </div>
  );
}
