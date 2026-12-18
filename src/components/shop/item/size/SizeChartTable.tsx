'use client';

import { useState } from 'react';
import { shownValue, type SizeChart, type SizeUnit } from '@/content/wsSizeChart';
import z from './sizeChart.module.css';

const UNITS: [SizeUnit, string][] = [
  ['in', 'Inches'],
  ['cm', 'CM'],
];

/** The measurements per size, in inches or centimeters (starting in the chart's own unit), and its tolerance note. */
export default function SizeChartTable({ chart }: { chart: SizeChart }) {
  const [unit, setUnit] = useState<SizeUnit>(chart.unit);
  return (
    <div className={z.measure}>
      <div className={z.measureHead}>
        <h3>Measurements</h3>
        <div className={z.units} role="radiogroup" aria-label="Unit">
          {UNITS.map(([u, label]) => (
            <button key={u} type="button" role="radio" aria-checked={unit === u} className={unit === u ? z.unitOn : undefined} onClick={() => setUnit(u)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={z.scroll}>
        <table className={z.table}>
          <thead>
            <tr>
              <th scope="col">Measurement</th>
              {chart.sizes.map((s) => (
                <th key={s} scope="col">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">{r.name}</th>
                {chart.sizes.map((s, i) => (
                  <td key={s}>{shownValue(r.values[i] ?? '', chart.unit, unit) || '–'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={z.note}>{chart.note || `Measured flat in ${unit === 'cm' ? 'centimeters' : 'inches'}.`}</p>
    </div>
  );
}
