'use client';

import { useCallback, useState } from 'react';
import { enforce } from './engine/sel';
import type { BuilderDef, BUpload, Patch, Sel } from './types';

/**
 * The builder's state (the design's BD): every choice (kept within the rules after each change, with the rule's
 * message when one switched something), the step open, the steps visited, front or back, the patch spot open, which
 * patch library tab and the uploads. `doc` is what a draft or a request keeps.
 */
export type BuilderDoc = { tid: string; sel: Sel; ups: BUpload[]; step: string; visited: string[] };

export function useBuilderState(T: BuilderDef, start: BuilderDoc, toast: (m: string) => void) {
  const [sel, setSelRaw] = useState<Sel>(() => enforce(T, start.sel).sel);
  const [ups, setUps] = useState<BUpload[]>(start.ups);
  const [step, setStep] = useState(T.steps.some((s) => s.id === start.step) ? start.step : T.steps[0].id);
  const [visited, setVisited] = useState<string[]>(start.visited);
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [spot, setSpot] = useState('lc');
  const [tab, setTab] = useState<Record<string, string>>({});
  // The 3D view in the preview, and full screen (the design's BD.v3).
  const [v3, setV3] = useState(false);
  const [full, setFull] = useState(false);
  const pickSide = useCallback((x: 'front' | 'back') => (setV3(false), setSide(x)), []);

  const change = useCallback(
    (fn: (s: Sel) => void) => {
      setSelRaw((cur) => {
        const next = structuredClone(cur);
        fn(next);
        const r = enforce(T, next);
        if (r.msg) setTimeout(() => toast(r.msg), 0);
        return r.sel;
      });
    },
    [T, toast],
  );
  const set = useCallback((id: string, v: unknown) => change((s) => void (s[id] = v)), [change]);
  const setPatch = useCallback((k: string, p: Partial<Patch>) => change((s) => void (s.patches = { ...s.patches, [k]: { ...(s.patches?.[k] as Patch), ...p } })), [change]);
  const go = useCallback(
    (id: string) => {
      setVisited((v) => (v.includes(step) ? v : [...v, step]));
      setStep(id);
      // The back of the jacket for its lettering and the full-back patch.
      if (id === 'letter') setSide('back');
      else if (id !== 'patches') setSide('front');
    },
    [step],
  );
  const addUpload = useCallback((u: BUpload) => setUps((L) => [...L.filter((x) => x.id !== u.id), u]), []);
  const doc: BuilderDoc = { tid: T.id, sel, ups, step, visited };
  return { sel, set, setPatch, change, ups, addUpload, step, go, visited, side, setSide, pickSide, v3, setV3, full, setFull, spot, setSpot, tab, setTab, doc };
}
export type BuilderState = ReturnType<typeof useBuilderState>;
