'use client';

import { useEffect, useRef } from 'react';
import MeasureForm from '@/components/measure/MeasureForm';
import { useMeasureForm } from '@/components/measure/useMeasureForm';
import type { MPerson, MPersonIn, MTeam } from '@/content/wsMeasure';
import { bx } from '../ui/cx';

/**
 * The partner enters someone's measurements (the design's bdDlg 'mtm'): the same form as their private link, saved on
 * the team. Escape or Cancel closes it without saving.
 */
type Props = { t: MTeam; p: MPerson; busy: boolean; save: (enter: NonNullable<MPersonIn['enter']>) => Promise<unknown>; close: () => void };

export default function MeasureDialog({ t, p, busy, save, close }: Props) {
  const form = useMeasureForm(t.template, t.mode, p, t.unit);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('input, select')?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [close]);
  const go = async () => {
    const r = form.attempt();
    if (!r.ok) return box.current?.querySelector<HTMLElement>('[aria-invalid="true"], select')?.focus();
    if (await save(r.entry)) close();
  };
  return (
    <div className={bx('bdlg')} role="dialog" aria-modal="true" aria-label={`Measurements for ${p.n}`}>
      <div ref={box}>
        <div className={bx('dh')}>
          <h3>
            Measurements · {p.n}
            {p.no ? ` #${p.no}` : ''}
          </h3>
          <button type="button" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
        <div className={bx('db')} style={{ paddingTop: 14 }}>
          <MeasureForm form={form} />
        </div>
        <div className={bx('df')}>
          <button type="button" className={bx('btn2')} onClick={close}>
            Cancel
          </button>
          <button type="button" className={bx('btn2 k')} disabled={busy || form.guide} onClick={() => void go()}>
            {form.ack ? 'Save Anyway' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
