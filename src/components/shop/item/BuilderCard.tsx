'use client';

import { money, type WsItem } from '@/content/wholesale';
import type { BuilderDef } from '../builder/types';
import type { BuilderDoc } from '../builder/useBuilderState';
import { fitFor, summaryFor, unitOf } from '../builder/engine/model';
import { sampleOf } from '../builder/engine/price';
import { ruleOf } from '../builder/engine/sel';
import type { Font } from '../studio/engine/types';
import c from './builderCard.module.css';

/**
 * The product builder on the item's page (the design's bdPage card): Design It Step by Step with the steps, or Pick Up
 * Where You Left Off at the step reached; Start or Continue Designing, Start Over; then how long it takes, from one
 * piece, a sample first. Once finished: the design's summary with Edit in Builder.
 */
type Props = { item: WsItem; T: BuilderDef; fonts: Font[]; draft: BuilderDoc | null; saved: string; inUse: boolean; partner: boolean; open: () => void; reset: () => void };

export default function BuilderCard({ item, T, fonts, draft, saved, inUse, partner, open, reset }: Props) {
  const steps = T.steps;
  const at = draft ? Math.max(0, steps.findIndex((s) => s.id === draft.step)) : -1;
  const unit = unitOf(T);
  const sel = draft ? fitFor(T, draft.sel) : null;
  // The builder's minimum, never under the item's own.
  const min = Math.max(ruleOf(T, 'minq')?.n ?? 1, item.min || 1);
  const count = (s: { opts: { t: string }[] }) => s.opts.some((o) => o.t === 'qty' || o.t === 'roster');
  return (
    <>
      <div className={c.card}>
        <h3>{inUse ? 'Your design is ready' : draft ? 'Pick up where you left off' : 'Design it step by step'}</h3>
        <p>
          {inUse && sel
            ? steps
                .filter((s) => s.id !== 'review')
                .slice(0, 3)
                .concat(steps.filter(count))
                .map((s) => summaryFor(T, sel, s.id, draft?.ups ?? [], fonts))
                .filter(Boolean)
                .join(' · ')
            : draft
              ? `Saved ${saved} · step ${at + 1} of ${steps.length}, ${steps[at]?.n.toLowerCase() ?? ''}.`
              : `Choose every part of the ${unit} and watch it update. About 5 minutes. Your progress saves as you go.`}
        </p>
        <ol>
          {steps.map((s, i) => (
            <li key={s.id} data-done={Boolean(draft && (inUse || i < at))}>
              <i>{i + 1}</i>
              {s.n}
            </li>
          ))}
        </ol>
        <div className={c.go}>
          <button type="button" className={c.k} onClick={open}>
            {inUse ? 'Edit in Builder' : draft ? 'Continue Designing' : 'Start Designing'}
          </button>
          {draft && (
            <button type="button" className={c.l} onClick={reset}>
              Start Over
            </button>
          )}
        </div>
      </div>
      <div className={c.facts}>
        <div>
          <b>5–7 weeks</b>
          <span>Made to order after you approve the proof</span>
        </div>
        <div>
          <b>
            From {min} {unit}
            {min === 1 ? '' : 's'}
          </b>
          <span>{min === 1 ? 'One for you or a whole team' : 'For your whole team'}</span>
        </div>
        <div>
          <b>{partner ? `${money(sampleOf(T.model))} sample` : 'Sample first'}</b>
          <span>Try one first, ships in 2 weeks</span>
        </div>
      </div>
    </>
  );
}
