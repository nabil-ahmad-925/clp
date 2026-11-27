'use client';

import { shown } from '../engine/shown';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import type { RosterCfg } from '../engine/types';
import { Field, Swatches } from '../parts';
import { fontOf } from '../engine/text';
import { rEdit, rosterFill } from './rosterActions';

/**
 * Names & numbers setup (the design's d3LPRos): the fields, where the name, number and initials go, the lettering
 * (font, color, outline, arch, method), the team's text style, and the limits. Every player gets the same.
 */
const GROUPS = ['Athletic', 'Script', 'Classic', 'Clean'];

export default function RosterPanel({ c }: { c: Ctx }) {
  const R = c.st.s.doc.roster;
  const cfg = R.cfg;
  const lib = c.data.library;
  const set = (p: Partial<RosterCfg>) =>
    rEdit(c, (x) => {
      Object.assign(x.cfg, p);
      x.checked = false;
    });
  const cb = (k: 'name' | 'num' | 'init' | 'numBack' | 'numFront' | 'numSleeve' | 'arch', label: string) => (
    <label className={cx('d3cb')}>
      <input type="checkbox" checked={Boolean(cfg[k])} disabled={R.locked} onChange={(e) => set({ [k]: e.target.checked })} />
      {label}
    </label>
  );
  const team = Object.values(c.st.s.doc.els)
    .flat()
    .find((e) => e.k === 'text');
  return (
    <>
      <h4>Names & numbers</h4>
      <p className={cx('d3sm')} style={{ marginTop: 0 }}>
        Set this up once. Every player gets the same font, color and placement, at true size.
      </p>
      {R.locked && <div className={cx('d3note')}>Roster is locked. Unlock it on the right to change setup.</div>}
      <div className={cx('d2sub')}>Fields</div>
      {cb('name', 'Player name')}
      {cb('num', 'Number')}
      {cb('init', 'Initials')}
      <div className={cx('d2sub')}>Placement</div>
      <label className={cx('d2f')}>
        Name goes
        <select value={cfg.nameAt} disabled={R.locked} onChange={(e) => set({ nameAt: e.target.value as RosterCfg['nameAt'] })}>
          <option value="above">Back, above the number</option>
          <option value="below">Back, below the number</option>
        </select>
      </label>
      <div className={cx('d3lab')}>Number goes on</div>
      {cb('numBack', 'Back · 8 in adult, 6 in youth')}
      {cb('numFront', 'Front · 4 in')}
      {cb('numSleeve', 'Left sleeve · 3 in')}
      {cfg.init && (
        <label className={cx('d2f')} style={{ marginTop: 8 }}>
          Initials go
          <select value={cfg.initAt} disabled={R.locked} onChange={(e) => set({ initAt: e.target.value as RosterCfg['initAt'] })}>
            <option value="cuff">Left sleeve cuff</option>
            <option value="hem">Front, left hem</option>
          </select>
        </label>
      )}
      <div className={cx('d2sub')}>Lettering</div>
      <label className={cx('d2f')}>
        Font
        <select value={fontOf(lib.fonts, cfg.font).id} disabled={R.locked} onChange={(e) => set({ font: e.target.value })}>
          {GROUPS.map((g) => (
            <optgroup key={g} label={g}>
              {shown(lib)
                .fontsWith(fontOf(lib.fonts, cfg.font).id)
                .filter((f) => f.group === g)
                .map((f) => (
                  <option key={f.id}>{f.id}</option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <div className={cx('d3lab')}>Color</div>
      <Swatches palette={lib.palette} cur={rosterFill(c)} pick={(fill) => set({ fill })} />
      <div className={cx('d3lab')}>Outline</div>
      <Swatches palette={lib.palette} cur={cfg.stroke} pick={(stroke) => set({ stroke })} label="Outline " off={{ on: !cfg.stroke, pick: () => set({ stroke: '' }), label: 'No outline' }} />
      {cb('arch', 'Arch the names')}
      <label className={cx('d2f')} style={{ marginTop: 8 }}>
        Applied with
        <select value={cfg.meth} disabled={R.locked} onChange={(e) => set({ meth: e.target.value })}>
          {['htv', 'screen', 'sub'].map((k) => (
            <option key={k} value={k}>
              {lib.methods[k]?.name ?? k}
            </option>
          ))}
        </select>
      </label>
      {team && !R.locked && (
        <button
          type="button"
          className={cx('d3btn l w')}
          style={{ marginTop: 12 }}
          onClick={() => set({ font: fontOf(lib.fonts, team.font).id, fill: team.fill || '#FFFFFF', stroke: team.stroke || '' }) && c.toast('Names use the team’s font and colors')}
        >
          Use the Team’s Text Style
        </button>
      )}
      <div className={cx('d2sub')}>Limits</div>
      <Field label="Most letters in a name" min={3} max={20} value={cfg.maxName} disabled={R.locked} commit={(v) => set({ maxName: Math.max(0, parseInt(v) || 0) })} />
      <div className={cx('d2g2')} style={{ marginTop: 8 }}>
        <Field label="Lowest number" min={0} max={999} value={cfg.lo} disabled={R.locked} commit={(v) => set({ lo: Math.max(0, parseInt(v) || 0) })} />
        <Field label="Highest number" min={0} max={999} value={cfg.hi} disabled={R.locked} commit={(v) => set({ hi: Math.max(0, parseInt(v) || 0) })} />
      </div>
    </>
  );
}
