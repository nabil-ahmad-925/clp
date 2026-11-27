'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Sel } from '../../types';
import type { Ctx3D } from '../types';
import { Exit } from './icons';
import Toolbar3D from './Toolbar3D';
import { useViewer3D } from './useViewer3D';
import s from './view3d.module.css';

/**
 * The 3D view in a preview area (the design's v3root): the model to drag, zoom and pan, its controls, Building 3D
 * preview while it builds, full screen (Escape leaves it), Save Image as a PNG. No WebGL: a short message and the 2D
 * front and back (`flat`), never an error.
 */
type Props = { type: string; sel: Sel; ctx: Ctx3D; title: string; file: string; flat: ReactNode; full: boolean; setFull: (on: boolean) => void; toast: (m: string) => void };

export default function View3D({ type, sel, ctx, title, file, flat, full, setFull, toast }: Props) {
  const { host, phase, busy, view, auto, go, reset, setAuto, snap, size } = useViewer3D(type, sel, ctx);
  const [w, setW] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  // Its width picks the toolbar's layout: labels when wide, tighter on a phone.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), e.preventDefault(), setFull(false));
    document.addEventListener('keydown', k, true);
    return () => document.removeEventListener('keydown', k, true);
  }, [full, setFull]);
  useEffect(() => void setTimeout(size, 30), [full, size]);
  const save = () => {
    const u = snap();
    if (!u) return toast('Couldn’t save the image in this browser');
    const a = document.createElement('a');
    a.href = u;
    a.download = `${file}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(`Image saved · ${file}.png`);
  };
  if (phase === 'none')
    return (
      <div className={s.fb}>
        <div className={s.fbm} role="status">
          <b>3D View Isn’t Available Here</b>
          <span>This browser or device can’t show 3D right now, so here is the 2D preview. Turn on hardware acceleration or try another browser to rotate it in 3D.</span>
        </div>
        <div className={s.fb2}>{flat}</div>
      </div>
    );
  const cls = [s.root, full && s.fs, w >= 760 && s.wide, w > 0 && w < 520 && s.tight].filter(Boolean).join(' ');
  return (
    <div className={cls} ref={root} data-v3={type}>
      <div className={s.fsh}>
        <span>
          <small>3D VIEW</small>
          <b>{title}</b>
        </span>
        <button type="button" className={s.x} aria-label="Exit full screen" onClick={() => setFull(false)}>
          <Exit />
          <span>Exit Full Screen</span>
        </button>
      </div>
      <div className={s.cv} ref={host} />
      {(phase === 'load' || busy) && (
        <div className={s.ld} role="status" aria-live="polite">
          <i />
          <span>Building 3D preview</span>
        </div>
      )}
      <p className={s.hint}>Drag to rotate · scroll or pinch to zoom · right-drag to pan · double-click to reset</p>
      <Toolbar3D view={view} auto={auto} full={full} go={go} setAuto={setAuto} reset={reset} toggleFull={() => setFull(!full)} save={save} />
    </div>
  );
}
