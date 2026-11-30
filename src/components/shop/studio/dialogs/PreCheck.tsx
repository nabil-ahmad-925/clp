'use client';

import { cx } from '../cx';
import type { Ctx } from '../actions';
import { nameOf } from '../engine/art';
import type { Go } from '../bars/TopBar';
import { hiddenLayers, hideAll } from '../modes/HiddenWarning';
import Dialog from './Dialog';

/**
 * Before you add to order, request a quote or use the design (the design's 'pre' dialog): hidden layers won't print
 * (show, leave or delete them) and the print problems that must be fixed. They can still go on: CLP's art team
 * contacts them before anything is made.
 */
const LABEL: Record<Go, string> = { order: 'Add to Order', quote: 'Request a Quote', use: 'Use This Design' };
const TITLE: Record<Go, string> = { order: 'Before you add to order', quote: 'Before you request a quote', use: 'Before you use this design' };

export default function PreCheck({ c, go, red, close, cont }: { c: Ctx; go: Go; red: string[]; close: () => void; cont: () => void }) {
  const H = hiddenLayers(c);
  const n = H.length;
  return (
    <Dialog
      title={TITLE[go]}
      close={close}
      foot={
        <>
          <button type="button" className={cx('d3btn l')} onClick={close}>
            Go Back and Fix
          </button>
          <button type="button" className={cx('d3btn')} onClick={cont}>
            {n ? 'Leave Hidden & ' : 'Continue: '}
            {LABEL[go]}
          </button>
        </>
      }
    >
      {n > 0 && (
        <div className={cx('d3warn')}>
          <b>
            {n} hidden {n > 1 ? 'layers' : 'layer'} won’t be printed
          </b>
          {H.map(([v, e]) => `${nameOf(e, c.art)} on ${v.name.toLowerCase()}`).join(', ')}. {n > 1 ? 'They stay' : 'It stays'} in your design file but {n > 1 ? 'are' : 'is'} left out of the print files.
          <div className={cx('d3wb')}>
            <button type="button" className={cx('d3btn l')} onClick={() => hideAll(c, 'show')}>
              Show {n > 1 ? 'Them' : 'It'}
            </button>
            <button type="button" className={cx('d3btn l')} onClick={cont}>
              Leave Hidden
            </button>
            <button type="button" className={cx('d3btn l')} onClick={() => hideAll(c, 'del')}>
              Delete {n > 1 ? 'Them' : 'It'}
            </button>
          </div>
        </div>
      )}
      {red.length > 0 && (
        <div className={cx('d3warn')} style={{ marginTop: n ? 12 : 0, background: '#FBEAE8', borderColor: '#EBB8B1' }}>
          <b>
            {red.length} print {red.length > 1 ? 'problems' : 'problem'}
          </b>
          <ul className={cx('d3list')}>
            {red.slice(0, 5).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {red.length > 5 && <div>+ {red.length - 5} more in Print check.</div>}
          You can still continue. Our art team contacts you before anything is made.
        </div>
      )}
    </Dialog>
  );
}
