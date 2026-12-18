'use client';

import { useState } from 'react';
import { hasChart, type SizeChart } from '@/content/wsSizeChart';
import SizeChartDialog from './SizeChartDialog';

/** "· Size Chart" by the quantities: opens the chart. Nothing when the product has none. */
export default function SizeChartLink({ chart, name, className }: { chart?: SizeChart; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  if (!hasChart(chart)) return null;
  return (
    <>
      {' · '}
      <button type="button" className={className} onClick={() => setOpen(true)}>
        Size Chart
      </button>
      {open && <SizeChartDialog chart={chart} name={name} onClose={() => setOpen(false)} />}
    </>
  );
}
