'use client';

import { useState } from 'react';
import { money } from '@/content/wholesale';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import { hidden } from '../engine/art';
import { rosterPieces } from '../engine/roster';
import type { Price } from '../engine/price';

/**
 * The bottom bar (the design's d3Bottom): spots designed, method and material, the roster; the quantity (set by the
 * roster when there is one) with the next price break; the price each and in total, and Price Breakdown.
 */
function Qty({ c, price, locked }: { c: Ctx; price: Price; locked: boolean }) {
  const [v, setV] = useState(String(price.q));
  const done = (now: string) => {
    const n = Math.max(1, Math.min(100000, parseInt(now) || 1));
    setV(String(n));
    if (n !== c.st.s.qty) c.st.set({ qty: n });
  };
  return (
    <label className={cx('d3qty')}>
      Quantity
      <input type="number" min={1} step={1} value={v} disabled={locked} title={locked ? 'Set by your names & numbers roster' : undefined} aria-describedby="d3qh" onChange={(e) => setV(e.target.value)} onBlur={(e) => done(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && done(e.currentTarget.value)} />
    </label>
  );
}

export default function BottomBar({ c, price, pb, setPb }: { c: Ctx; price: Price; pb: boolean; setPb: (o: boolean) => void }) {
  const { s } = c.st;
  const lib = c.data.library;
  const views = c.data.areas.views;
  const R = s.doc.roster;
  const rn = rosterPieces(R);
  const used = views.filter((v) => (s.doc.els[v.id] ?? []).some((e) => !hidden(e))).length;
  const by = c.rc?.by ?? {};
  const z = Object.keys(by);
  const hint = rn ? `From roster: ${z.slice(0, 3).map((k) => `${k} ${by[k]}`).join(' · ')}${z.length > 3 ? ' …' : ''}` : price.next ? `Item drops to ${money(price.next[1])} at ${price.next[0]}+` : 'Best price tier reached';
  return (
    <>
      <span className={cx('d3bbr')}>
        {used} of {views.length} {c.st.wrap ? 'panels' : 'spots'} designed · {lib.methods[s.look.meth]?.name} on {(lib.materials[s.look.mat]?.name ?? '').toLowerCase()}
        {R.rows.length ? ` · ${R.rows.length} names & numbers ${R.locked ? '(locked)' : '(not locked)'}` : ''}
      </span>
      <span className={cx('d3qb')}>
        <Qty key={price.q} c={c} price={price} locked={rn > 0} />
        <span className={cx('d3qh')} id="d3qh">
          {hint}
        </span>
      </span>
      {c.item.price > 0 ? (
        <span className={cx('pr')}>
          <b>{money(price.each)} each</b>
          <span>
            {money(price.total)} for {price.q}
            {price.setup ? ` · incl. ${money(price.setup)} setup` : ''}
            {price.helpTotal ? ` · incl. ${money(price.helpTotal)} design help` : ''}
          </span>
          <button type="button" className={cx('d3lnk')} aria-expanded={pb} onClick={() => setPb(!pb)}>
            Price Breakdown
          </button>
        </span>
      ) : (
        <span className={cx('pr')}>
          <b>Price on request</b>
          <span>We quote it with your design</span>
        </span>
      )}
    </>
  );
}
