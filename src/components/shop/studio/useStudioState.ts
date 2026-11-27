'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Help } from './engine/price';
import { newRoster } from './engine/roster';
import type { El, Look, Roster, StudioData, Zone } from './engine/types';

/**
 * The studio's state (the design's D2): the layers on each view, what's selected, undo and redo, the mode (Design,
 * Preview, Print files), the open tool, zoom, the look (material and method), the item color, quantity, the names &
 * numbers roster, design help and the draft's name. Every change to the design goes through `edit`, which keeps the step
 * for Undo (60 at most, as the design).
 */
export type Tool = 'uploads' | 'brand' | 'text' | 'roster' | 'graphics' | 'templates' | 'look' | 'layouts' | 'products';
export type Mode = 'design' | 'preview' | 'files';
export type Doc = { els: Record<string, El[]>; roster: Roster };
export type StudioState = {
  doc: Doc;
  sel: string | null;
  vi: number;
  mode: Mode;
  tool: Tool;
  zoom: number;
  look: Look;
  color: string;
  qty: number;
  rp: number;
  rt: 'list' | 'player' | 'all' | 'proof';
  help: Help;
  name: string;
};
export type Draft = Partial<Pick<StudioState, 'look' | 'color' | 'qty' | 'help' | 'name'>> & { doc?: Doc };

let uid = 1;
export const newId = () => `e${Date.now().toString(36)}${(uid++).toString(36)}`;

export function useStudioState(data: StudioData, draft: Draft | null, start: { color: string; qty: number; tool?: Tool }) {
  const wrap = data.areas.mode === 'wrap';
  const [s, setS] = useState<StudioState>(() => ({
    doc: draft?.doc ?? { els: {}, roster: newRoster() },
    sel: null,
    vi: 0,
    mode: 'design',
    tool: start.tool ?? (wrap ? 'templates' : 'brand'),
    zoom: 100,
    look: draft?.look ?? { mat: data.look.mat, meth: data.look.meth },
    color: draft?.color ?? start.color,
    qty: draft?.qty ?? start.qty,
    rp: 0,
    rt: 'list',
    help: draft?.help ?? null,
    name: draft?.name ?? '',
  }));
  // Undo and redo: snapshots of the layers and roster, kept outside React's state (each change recorded once).
  const hist = useRef<string[]>([]);
  const fut = useRef<string[]>([]);
  // How many steps Undo and Redo hold (shown on their buttons).
  const [steps, setSteps] = useState({ back: 0, ahead: 0 });
  const counted = () => setSteps({ back: hist.current.length, ahead: fut.current.length });
  const latest = useRef(s);
  useEffect(() => {
    latest.current = s;
  });
  const record = useCallback(() => {
    hist.current = [...hist.current, JSON.stringify(latest.current.doc)].slice(-60);
    fut.current = [];
    counted();
  }, []);

  const set = useCallback((patch: Partial<StudioState> | ((x: StudioState) => Partial<StudioState>)) => setS((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) })), []);
  /** A change to the design (undoable): `fn` changes a copy of the layers and roster. */
  const edit = useCallback(
    (fn: (d: Doc) => void, after?: Partial<StudioState>) => {
      record();
      setS((x) => {
        const d: Doc = JSON.parse(JSON.stringify(x.doc));
        fn(d);
        return { ...x, ...after, doc: d };
      });
    },
    [record],
  );
  /** A step of one gesture (dragging, sizing, turning): `mark` puts its start in the history once. */
  const live = useCallback((fn: (d: Doc) => void) => {
    setS((x) => {
      const d: Doc = { ...x.doc, els: { ...x.doc.els } };
      for (const k of Object.keys(d.els)) d.els[k] = d.els[k].map((e) => ({ ...e }));
      fn(d);
      return { ...x, doc: d };
    });
  }, []);
  const step = (from: React.MutableRefObject<string[]>, to: React.MutableRefObject<string[]>) => {
    const last = from.current[from.current.length - 1];
    if (!last) return;
    to.current = [...to.current, JSON.stringify(latest.current.doc)];
    from.current = from.current.slice(0, -1);
    setS((x) => ({ ...x, doc: JSON.parse(last), sel: null }));
    counted();
  };
  const undo = () => step(hist, fut);
  const redo = () => step(fut, hist);

  const view = data.areas.views[Math.min(s.vi, data.areas.views.length - 1)];
  const els = s.doc.els[view.id] ?? [];
  const sel = els.find((e) => e.id === s.sel) ?? null;
  const tpl = useMemo(() => {
    const all = Object.values(s.doc.els).flat().filter((e) => e.k === 'tpl');
    if (!all.length) return null;
    const cols = {} as Record<Zone, string>;
    (['Primary', 'Secondary', 'Accent', 'Trim'] as Zone[]).forEach((z) => (cols[z] = all.find((x) => x.z === z)?.fill ?? data.library.colorways[0].zones[z]));
    return { t: all[0].t!, tid: all[0].tid, p: all[0].p ?? 0, cols };
  }, [s.doc.els, data.library.colorways]);
  return { s, set, edit, live, mark: record, undo, redo, canUndo: steps.back > 0, canRedo: steps.ahead > 0, view, els, sel, tpl, wrap };
}
export type Studio = ReturnType<typeof useStudioState>;
