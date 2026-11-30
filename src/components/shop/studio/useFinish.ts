'use client';

import { useState } from 'react';
import type { Ctx } from './actions';
import type { Go } from './bars/TopBar';
import { viewIssues } from './engine/checks';
import { hiddenLayers } from './modes/HiddenWarning';

/**
 * Finishing (the design's d3Go): Add to Order, Request a Quote or Use This Design. Hidden layers, or print problems
 * that must be fixed (not for Use This Design), ask first; then it goes.
 */
export const redIssues = (c: Ctx) => c.data.areas.views.flatMap((v) => viewIssues(v, c.st.s.doc.els[v.id] ?? [], c.chk).filter(([lv]) => lv === 'r').map(([, m]) => `${v.name}: ${m}`));

export function useFinish(c: Ctx, done: (go: Go) => void) {
  const [pre, setPre] = useState<Go | null>(null);
  const go = (g: Go) => {
    if (hiddenLayers(c).length || (g !== 'use' && redIssues(c).length)) return setPre(g);
    done(g);
  };
  return {
    pre,
    go,
    cancel: () => setPre(null),
    cont: () => {
      const g = pre;
      setPre(null);
      if (g) done(g);
    },
  };
}
