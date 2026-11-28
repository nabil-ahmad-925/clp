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

/**
 * Phones and small tablets (900px and under, where the open panel sits below the canvas): scroll the studio to the
 * panel just picked, under the sticky top bar, so the tap shows something. Wider screens keep the panel beside the canvas.
 */
function revealPanel(from: HTMLElement) {
  if (!window.matchMedia('(max-width: 900px)').matches) return;
  const root = from.closest<HTMLElement>(`.${cx('root')}`);
  requestAnimationFrame(() => {
    const panel = root?.querySelector<HTMLElement>(`.${cx('d2lp')}`);
    if (!root || !panel) return;
    const bar = root.querySelector<HTMLElement>(`.${cx('d2tb')}`)?.offsetHeight ?? 0;
    const top = root.scrollTop + panel.getBoundingClientRect().top - root.getBoundingClientRect().top - bar - 8;
    root.scrollTo({ top, behavior: 'smooth' });
  });
}

export default function Rail({ c }: { c: Ctx }) {
  const cur = c.st.s.tool === 'templates' && !c.st.wrap ? 'brand' : c.st.s.tool;
  return (
    <nav className={cx('d2rail')} aria-label="Tools">
      {TOOLS.filter(([k]) => k !== 'templates' || c.st.wrap).map(([k, n]) => (
        <button key={k} type="button" className={cx(cur === k && 'on')} aria-pressed={cur === k} onClick={(e) => {
            c.st.set({ tool: k, ...(k === 'roster' ? { mode: 'design' as const } : {}) });
            revealPanel(e.currentTarget);
          }}
        >
          <Icon k={k} s={20} />
          {n}
        </button>
      ))}
    </nav>
  );
}
