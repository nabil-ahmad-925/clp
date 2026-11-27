'use client';

import { cx } from '../cx';
import type { Ctx } from '../actions';
import type { RosterCheck } from '../engine/roster';
import { AllPlayers, PlayerView, ProofSheet } from './RosterViews';
import RosterTable from './RosterTable';

/** The middle while Names & Numbers is open: Roster, Player, All Players and Proof Sheet. */
const TABS = [
  ['list', 'Roster'],
  ['player', 'Player'],
  ['all', 'All Players'],
  ['proof', 'Proof Sheet'],
] as const;

export default function RosterCenter({ c, ck }: { c: Ctx; ck: RosterCheck }) {
  const { rt } = c.st.s;
  const n = c.st.s.doc.roster.rows.length;
  return (
    <div className={cx('d3ros')}>
      <div className={cx('d3rbar')}>
        <div className={cx('d3seg')} role="tablist">
          {TABS.map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={rt === k} className={cx(rt === k && 'on')} onClick={() => c.st.set({ rt: k })}>
              {label}
              {k === 'list' && n ? ` · ${n}` : ''}
            </button>
          ))}
        </div>
      </div>
      {rt === 'list' && <RosterTable c={c} ck={ck} />}
      {rt === 'player' && <PlayerView c={c} />}
      {rt === 'all' && <AllPlayers c={c} ck={ck} />}
      {rt === 'proof' && <ProofSheet c={c} ck={ck} />}
    </div>
  );
}
