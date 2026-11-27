'use client';

import { useState } from 'react';
import { money } from '@/content/wholesale';
import { cx } from '../cx';
import { FEES, type Help } from '../engine/price';
import Dialog from './Dialog';

/**
 * Get design help (the design's): clean up a logo (vector redraw) or design something new (revisions included,
 * extra ones counted), or no help. One-time fees from CLP's artwork price list; the days add to the delivery date.
 */
type K = 'redraw' | 'design' | 'none';

export default function DesignHelp({ help, save, close }: { help: Help; save: (h: Help) => void; close: () => void }) {
  const [sel, setSel] = useState<K>(help?.k ?? 'design');
  const [rev, setRev] = useState(help?.rev ?? 0);
  const ex = sel === 'design' ? rev : 0;
  const amt = sel === 'redraw' ? FEES.vector.amt : sel === 'design' ? FEES.help.amt + ex * FEES.revision.amt : 0;
  const days = sel === 'redraw' ? FEES.vector.days : sel === 'design' ? FEES.help.days + ex * FEES.revision.days : 0;
  const opt = (k: K, t: string, sub: string, pr: string) => (
    <button type="button" role="radio" aria-checked={sel === k} className={cx('d3hp', sel === k && 'on')} onClick={() => setSel(k)}>
      <span className={cx('dot')} />
      <span className={cx('tx')}>
        <b>{t}</b>
        <span>{sub}</span>
      </span>
      <span className={cx('pr')}>{pr}</span>
    </button>
  );
  return (
    <Dialog
      title="Get design help"
      close={close}
      foot={
        <>
          <button type="button" className={cx('d3btn l')} onClick={close}>
            Cancel
          </button>
          <button type="button" className={cx('d3btn')} onClick={() => save(sel === 'none' ? null : { k: sel, rev: sel === 'design' ? rev : 0 })}>
            {sel === 'none' ? 'Save' : 'Add to My Design'}
          </button>
        </>
      }
    >
      <p className={cx('d3sm')} style={{ marginTop: 0 }}>
        Our art team works on your design before the proof. One-time fees from CLP’s artwork price list, and the days are added to your delivery date.
      </p>
      <div className={cx('d3hpl')} role="radiogroup" aria-label="Design help">
        {opt('redraw', 'Clean up my logo', `Vector redraw of a blurry or low-resolution logo · adds ${FEES.vector.days} business day`, money(FEES.vector.amt))}
        {opt('design', 'Design something new', `A designer builds it with you · ${FEES.help.revisions} revisions included · adds ${FEES.help.days} business days`, `from ${money(FEES.help.amt)}`)}
        {opt('none', 'No help needed', 'I’ll finish the design myself', money(0))}
      </div>
      {sel === 'design' && (
        <div className={cx('d3hrv')}>
          <span>
            <b>Extra revisions</b>
            <span>
              {money(FEES.revision.amt)} each · {FEES.revision.days} business day each
            </span>
          </span>
          <span className={cx('d3stp')}>
            <button type="button" aria-label="Fewer extra revisions" disabled={!ex} onClick={() => setRev(Math.max(0, rev - 1))}>
              −
            </button>
            <b aria-live="polite">{ex}</b>
            <button type="button" aria-label="More extra revisions" disabled={ex >= 6} onClick={() => setRev(Math.min(6, rev + 1))}>
              +
            </button>
          </span>
        </div>
      )}
      <div className={cx('d3sum2')} style={{ marginTop: 12 }}>
        <span>One-time</span>
        <b>{money(amt)}</b>
        <span>Adds</span>
        <b>{days ? `${days} business ${days > 1 ? 'days' : 'day'}` : 'Nothing'}</b>
      </div>
    </Dialog>
  );
}
