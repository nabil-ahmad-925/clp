'use client';

import { cx } from './cx';
import Icon from './Icon';
import type { Ctx } from './actions';
import type { Tool } from './useStudioState';

/** The tool rail (the design's d2rail): Templates only on a full-wrap item. */
const TOOLS: [Tool, string][] = [
  ['uploads', 'Uploads'],
  ['brand', 'Brand & licensed'],
  ['templates', 'Templates'],
  ['text', 'Text'],
  ['roster', 'Names & numbers'],
  ['graphics', 'Graphics'],
  ['look', 'Look'],
  ['layouts', 'Layouts'],
  ['products', 'Products'],
];

export default function Rail({ c }: { c: Ctx }) {
  const cur = c.st.s.tool === 'templates' && !c.st.wrap ? 'brand' : c.st.s.tool;
  return (
    <nav className={cx('d2rail')} aria-label="Tools">
      {TOOLS.filter(([k]) => k !== 'templates' || c.st.wrap).map(([k, n]) => (
        <button key={k} type="button" className={cx(cur === k && 'on')} aria-pressed={cur === k} onClick={() => c.st.set({ tool: k, ...(k === 'roster' ? { mode: 'design' as const } : {}) })}>
          <Icon k={k} s={20} />
          {n}
        </button>
      ))}
    </nav>
  );
}
