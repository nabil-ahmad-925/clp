'use client';

import { useState } from 'react';
import Icon from '../Icon';
import { cx } from '../cx';
import { applyTemplate, type Ctx } from '../actions';
import { tplPreview } from '../engine/templates';
import Uploads from './Uploads';
import AiDesigns from './AiDesigns';
import Zones from './Zones';

/**
 * Templates for a full-wrap item (the design's d3LPTpl): pick one of the templates (each covers every panel with 4
 * color zones), upload your own art per panel, or describe it and get 4 options (needs an account).
 */
type Path = 'pick' | 'up' | 'ai';
const PATHS: [Path, string, string][] = [
  ['pick', 'Pick a Template', 'grid'],
  ['up', 'Upload Your Own', 'up'],
  ['ai', 'Describe It (AI)', 'spark'],
];

export function TemplateGrid({ c }: { c: Ctx }) {
  const cur = c.st.tpl;
  const lib = c.data.library;
  const cols = cur?.cols ?? lib.colorways[0].zones;
  return (
    <div className={cx('d3tt')}>
      {lib.templates.map((t) => (
        <button
          key={t.id}
          type="button"
          className={cx(cur?.t === t.id && 'on')}
          aria-label={`${t.n} template`}
          onClick={() => (applyTemplate(c, t.id, cur?.p ?? 0, { ...cols }), c.toast(`${t.n} applied to every panel`))}
        >
          <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: tplPreview(t.id, cur?.t === t.id ? cur.p : 0, cols) }} />
          {t.n}
        </button>
      ))}
    </div>
  );
}

export default function Templates({ c }: { c: Ctx }) {
  const [path, setPath] = useState<Path>('pick');
  const cur = c.st.tpl;
  return (
    <>
      <h4>Templates</h4>
      <div className={cx('d3paths')}>
        {PATHS.map(([k, n, ic]) => (
          <button key={k} type="button" className={cx(path === k && 'on')} aria-pressed={path === k} onClick={() => setPath(k)}>
            <Icon k={ic} s={20} />
            {n}
          </button>
        ))}
      </div>
      {path === 'pick' &&
        (cur ? (
          <>
            <Zones c={c} />
            <div className={cx('d2sub')}>Change pattern</div>
            <TemplateGrid c={c} />
          </>
        ) : (
          <>
            <div className={cx('d2sub')}>{c.data.library.templates.length} templates</div>
            <TemplateGrid c={c} />
            <p className={cx('d3sm')}>Each template covers every panel (front, back, sleeves, collar) and has 4 color zones you can change.</p>
          </>
        ))}
      {path === 'up' && (
        <>
          <div style={{ marginTop: 12 }}>
            <Uploads c={c} compact />
          </div>
          <p className={cx('d3sm')}>Uploads go on the panel you’re viewing. Switch panels under the canvas. A PNG per panel at 150 dpi, or one layered file for the whole kit (AI, PDF, SVG) that our team fits.</p>
          {cur && <Zones c={c} />}
        </>
      )}
      {path === 'ai' && <AiDesigns c={c} />}
    </>
  );
}
