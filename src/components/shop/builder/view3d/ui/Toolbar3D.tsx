'use client';

import type { ViewName } from '../viewer';
import { Exit, Full, Home, Rot, Save } from './icons';
import s from './view3d.module.css';

/** The 3D view's controls (the design's v3tb): Front, Back, Left, Right, Auto-Rotate, Reset, Full Screen, Save Image. */
const VIEWS: [ViewName, string][] = [
  ['front', 'Front'],
  ['back', 'Back'],
  ['left', 'Left'],
  ['right', 'Right'],
];
type Props = { view: ViewName | null; auto: boolean; full: boolean; go: (v: ViewName) => void; setAuto: (on: boolean) => void; reset: () => void; toggleFull: () => void; save: () => void };

export default function Toolbar3D({ view, auto, full, go, setAuto, reset, toggleFull, save }: Props) {
  return (
    <div className={s.tb} role="toolbar" aria-label="3D view controls">
      <div className={s.g} role="group" aria-label="Camera views">
        {VIEWS.map(([v, n]) => (
          <button key={v} type="button" className={view === v ? s.on : ''} aria-pressed={view === v} onClick={() => go(v)}>
            {n}
          </button>
        ))}
      </div>
      <span className={s.sep} aria-hidden />
      <button type="button" className={`${s.i} ${auto ? s.on : ''}`} aria-pressed={auto} title="Auto-Rotate" aria-label="Auto-rotate" onClick={() => setAuto(!auto)}>
        <Rot />
        <span className={s.lb}>Auto-Rotate</span>
      </button>
      <button type="button" className={s.i} title="Reset View" aria-label="Reset view" onClick={reset}>
        <Home />
        <span className={s.lb}>Reset</span>
      </button>
      <button type="button" className={s.i} title={full ? 'Exit Full Screen' : 'Full Screen'} aria-label={full ? 'Exit full screen' : 'Full screen'} onClick={toggleFull}>
        {full ? <Exit /> : <Full />}
        <span className={s.lb}>{full ? 'Exit Full Screen' : 'Full Screen'}</span>
      </button>
      <button type="button" className={s.i} title="Save Image" aria-label="Save image as PNG" onClick={save}>
        <Save />
        <span className={s.lb}>Save Image</span>
      </button>
    </div>
  );
}
