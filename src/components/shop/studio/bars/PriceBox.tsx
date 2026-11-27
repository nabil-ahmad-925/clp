'use client';

import { money } from '@/content/wholesale';
import Icon from '../Icon';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import type { Price } from '../engine/price';
import { rosterPieces } from '../engine/roster';

/** The price breakdown (the design's d3PBox): the item at its tier, extra spots, names, royalty, setup, design help. */
export default function PriceBox({ c, p, close }: { c: Ctx; p: Price; close: () => void }) {
  const meth = (c.data.library.methods[c.st.s.look.meth]?.name ?? '').toLowerCase();
  const rn = rosterPieces(c.st.s.doc.roster);
  const days = p.help.length ? Math.max(...p.help.filter((x) => !/Extra revisions/.test(x.n)).map((x) => x.days), 0) + p.help.filter((x) => /Extra revisions/.test(x.n)).reduce((a, x) => a + x.days, 0) : 0;
  const row = (a: string, b: string, t = false) => (
    <div className={cx('r', t && 't')}>
      <span>{a}</span>
      <span>{b}</span>
    </div>
  );
  return (
    <div className={cx('d3pbx')} role="dialog" aria-label="Price breakdown">
      <h5>
        Price breakdown
        <button type="button" className={cx('d3ic')} onClick={close} aria-label="Close price breakdown">
          <Icon k="x" />
        </button>
      </h5>
      {row(`${c.item.name} · ${p.q} pcs tier · 1 spot included`, money(p.base))}
      {p.wrap ? row(`Decoration · ${meth}, every panel`, 'included') : p.spots > 1 ? row(`${p.spots - 1} more ${p.spots - 1 === 1 ? 'spot' : 'spots'} · ${meth}`, money(p.extra)) : null}
      {p.nn > 0 && row(`Names & numbers · ${rn} pieces`, money(p.nn))}
      {p.roy > 0 && row(`Licensing royalty · ${p.royPct}%`, money(p.roy))}
      {row('Each', money(p.each), true)}
      {p.setup > 0 && row(p.setupWhat, money(p.setup))}
      {p.help.map((x) => (
        <div key={x.n} className={cx('r')}>
          <span>{x.n} · one-time</span>
          <span>{money(x.amt)}</span>
        </div>
      ))}
      {days > 0 && row(`Artwork adds ${days} business ${days > 1 ? 'days' : 'day'} before your proof`, '')}
      {row(`Total for ${p.q}`, money(p.total), true)}
      <p>
        {c.partner ? 'Partner pricing from your price list.' : 'List pricing.'} Final price is confirmed on your proof. Tax and shipping are added at checkout.
        {rn ? ' Quantity and sizes come from your names & numbers roster.' : ''}
      </p>
    </div>
  );
}
