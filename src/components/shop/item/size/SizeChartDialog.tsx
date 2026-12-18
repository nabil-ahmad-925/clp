'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { howLines, type SizeChart } from '@/content/wsSizeChart';
import SizeChartTable from './SizeChartTable';
import z from './sizeChart.module.css';

/** The product page's Size Chart: how to measure, then the measurements per size. Closes with ×, Escape or a click outside. */
export default function SizeChartDialog({ chart, name, onClose }: { chart: SizeChart; name: string; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  const how = howLines(chart);
  return createPortal(
    <div className={z.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={z.box} role="dialog" aria-modal="true" aria-labelledby="ws-size-chart">
        <div className={z.head}>
          <div>
            <span className={z.product}>{name}</span>
            <h2 id="ws-size-chart">Size Chart</h2>
          </div>
          <button ref={close} type="button" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        {(chart.how || how.length > 0) && (
          <div className={z.how}>
            <h3>How to Measure</h3>
            {chart.how && <p>{chart.how}</p>}
            {how.map((h) => (
              <p key={h.name}>
                <b>{h.name}</b>
                <br />
                {h.how}
              </p>
            ))}
          </div>
        )}
        <SizeChartTable chart={chart} />
      </div>
    </div>,
    document.body,
  );
}
