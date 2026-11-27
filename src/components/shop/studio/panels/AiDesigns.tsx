'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '../Icon';
import { cx } from '../cx';
import { applyTemplate, type Ctx } from '../actions';
import { aiOptions, type AiAsk, type AiOption } from '../engine/ai';
import { tplPreview } from '../engine/templates';
import Zones from './Zones';

/**
 * Describe it (the design's AI options): words, styles and up to 3 colors make 4 options from the template parts,
 * each one applied to every panel and still editable by zone. Needs an account.
 */
const STYLES = ['bold', 'classic', 'modern', 'retro'];

export default function AiDesigns({ c }: { c: Ctx }) {
  const [a, setA] = useState<AiAsk>({ q: '', st: [], cols: [] });
  const [opts, setOpts] = useState<AiOption[]>([]);
  const lib = c.data.library;
  if (!c.partner)
    return (
      <div className={cx('d3warn i')} style={{ marginTop: 12 }}>
        <b>Sign in to describe a design</b>
        Describe your kit in words and we make 4 options to start from. It needs a CLP account.
        <div className={cx('d3wb')}>
          <Link className={cx('d3btn l')} href={`/sign-in/?next=${encodeURIComponent(typeof window === 'undefined' ? '/' : window.location.pathname + window.location.search)}`}>
            Sign In
          </Link>
        </div>
      </div>
    );
  const toggle = (list: string[], x: string, max = 9) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x].slice(-max));
  const name = (o: AiOption) => `${lib.templates.find((t) => t.id === o.t)?.n ?? ''} · ${(lib.scales.find(([k]) => k === String(o.p))?.[1] ?? '').toLowerCase()}`;
  return (
    <>
      <label className={cx('d2f')} style={{ marginTop: 12 }}>
        Describe your kit
        <textarea className={cx('d3ta')} value={a.q} placeholder="e.g. navy and gold hoops, modern, with a halftone fade" onChange={(e) => setA({ ...a, q: e.target.value })} />
      </label>
      <div className={cx('d3lab')}>Style</div>
      <div className={cx('d3chips')}>
        {STYLES.map((s) => (
          <button key={s} type="button" className={cx(a.st.includes(s) && 'on')} aria-pressed={a.st.includes(s)} onClick={() => setA({ ...a, st: toggle(a.st, s) })}>
            {s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <div className={cx('d3lab')}>Colors (pick up to 3)</div>
      <div className={cx('d3sw')}>
        {lib.palette.map((col) => (
          <button key={col} type="button" className={cx(a.cols.includes(col) && 'on')} style={{ background: col }} aria-label={col} aria-pressed={a.cols.includes(col)} onClick={() => setA({ ...a, cols: toggle(a.cols, col, 3) })} />
        ))}
      </div>
      <button
        type="button"
        className={cx('d3btn w')}
        style={{ marginTop: 12 }}
        onClick={() => {
          setOpts(aiOptions(lib, a));
          c.toast('4 options ready · apply one, then edit any zone');
        }}
      >
        <Icon k="spark" />
        Generate 4 Options
      </button>
      <p className={cx('d3note')}>Made from our template parts, so every option stays layered and each zone can be changed.</p>
      {opts.length > 0 && (
        <div className={cx('d3opts')}>
          {opts.map((o, i) => (
            <div key={i} className={cx('d3opt')}>
              <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: tplPreview(o.t, o.p, o.cols) }} />
              <b>{name(o)}</b>
              <button type="button" className={cx('d3btn')} onClick={() => (applyTemplate(c, o.t, o.p, { ...o.cols }), c.toast('Applied to every panel · change any zone below'))}>
                Apply
              </button>
            </div>
          ))}
        </div>
      )}
      {c.st.tpl && <Zones c={c} />}
    </>
  );
}
