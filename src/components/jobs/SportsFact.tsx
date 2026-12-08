'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { LuVolleyball } from 'react-icons/lu';
import styles from '@/components/sections/ListingCard.module.css';
import own from './JobListingCard.module.css';

const MAX_LINES = 2;

/**
 * A role card's sports line: every sport, wrapping to a second line when it needs to; only when they still don't fit
 * in two lines, the first ones and "+N" for the rest. Fitted again whenever the card's width changes.
 */
export default function SportsFact({ labels }: { labels: string[] }) {
  const text = useRef<HTMLSpanElement>(null);
  const key = labels.join('|');
  // How many show, for this list at this width (a new list or width starts again from all of them).
  const [fit, setFit] = useState({ key: '', width: 0, shown: labels.length });
  const shown = fit.key === key ? fit.shown : labels.length;
  const width = fit.key === key ? fit.width : 0;
  const lastWidth = useRef(0);

  // Over two lines: one fewer (each step renders and checks again), down to one and "+N".
  useLayoutEffect(() => {
    const el = text.current;
    if (!el) return;
    const check = () => {
      const line = parseFloat(getComputedStyle(el).lineHeight) || 21;
      const over = el.scrollHeight > line * MAX_LINES + 1;
      if (over && shown > 1) setFit({ key, width: el.clientWidth, shown: shown - 1 });
    };
    check();
  }, [key, shown, width]);

  // A new width (the card resized): all of them again, then fitted.
  useLayoutEffect(() => {
    const el = text.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (w === lastWidth.current) return;
      lastWidth.current = w;
      setFit({ key, width: w, shown: labels.length });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [key, labels.length]);

  const rest = labels.length - shown;
  return (
    <span className={`${styles.fact} ${own.sportFact}`} title={labels.join(', ')}>
      <LuVolleyball size={15} aria-hidden />
      <span ref={text} className={own.sportText}>
        {labels.slice(0, shown).join(', ')}
        {rest > 0 && <span className={own.more}> +{rest}</span>}
      </span>
    </span>
  );
}
