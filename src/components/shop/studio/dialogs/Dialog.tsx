'use client';

import { useEffect, useRef } from 'react';
import Icon from '../Icon';
import { cx } from '../cx';

/** The studio's dialog (the design's d3Dlg): a title with Close, the body and its buttons; Escape closes it. */
export default function Dialog({ title, close, foot, children }: { title: string; close: () => void; foot: React.ReactNode; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('input,textarea,button[aria-checked="true"]')?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), close());
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [close]);
  return (
    <div className={cx('d3dlg')} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className={cx('d3dlgb')} ref={box}>
        <div className={cx('d3dh')}>
          <h3>{title}</h3>
          <button type="button" className={cx('d3ic')} onClick={close} aria-label="Close">
            <Icon k="x" />
          </button>
        </div>
        <div className={cx('d3db')}>{children}</div>
        <div className={cx('d3df')}>{foot}</div>
      </div>
    </div>
  );
}
