'use client';

import { useEffect } from 'react';
import { deleteSel, type Ctx } from './actions';

/**
 * The studio's keys: Ctrl or Cmd+Z undo, with Shift (or Y) redo, Delete removes the selected layer, the arrows nudge
 * it (Shift for more), Escape clears the selection. Never while typing in a field.
 */
export function useStudioKeys(c: Ctx, on: boolean) {
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const { st } = c;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) st.redo();
        else st.undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        return st.redo();
      }
      if (st.s.mode !== 'design') return;
      const sel = st.sel;
      if (!sel) return;
      if (e.key === 'Escape') return st.set({ sel: null });
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        return deleteSel(c);
      }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d || sel.lock) return;
      e.preventDefault();
      const step = e.shiftKey ? 0.05 : 0.01;
      const v = st.view;
      st.edit((doc) => (doc.els[v.id] = (doc.els[v.id] ?? []).map((x) => (x.id === sel.id ? { ...x, x: x.x + d[0] * step, y: x.y + d[1] * step } : x))));
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [c, on]);
}
