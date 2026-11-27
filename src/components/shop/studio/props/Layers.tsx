'use client';

import { cx } from '../cx';
import Icon from '../Icon';
import { deleteSel, toggleHide, type Ctx } from '../actions';
import { hidden, nameOf } from '../engine/art';

/**
 * The layers on this view, top first (the design's d3Layers): the roster's name and number (opens Names & Numbers),
 * each layer with its lock, Hide (stays in the design, not printed) and Delete (undoable); template zones can't be
 * deleted one by one.
 */
export default function Layers({ c }: { c: Ctx }) {
  const { s, view: v, els } = c.st;
  const ro = c.rosterEls(v).length;
  const nh = els.filter((e) => hidden(e) && e.k !== 'tpl').length;
  const player = s.doc.roster.rows[s.rp]?.nm || 'player';
  return (
    <div className={cx('d2sec')}>
      <h4 style={{ fontSize: 14 }}>
        Layers · {v.name}
        {els.length > 0 && (
          <span className={cx('d3lc')}>
            {els.length}
            {nh ? ` · ${nh} hidden` : ''}
          </span>
        )}
      </h4>
      {ro > 0 && (
        <button type="button" className={cx('d2layer')} style={{ width: '100%', border: 0, background: 'none', textAlign: 'left', font: 'inherit' }} onClick={() => c.st.set({ tool: 'roster' })} title="Edit in Names & Numbers">
          <span className={cx('d2nm')}>Names & numbers · {player} (from roster)</span>
          <span className={cx('d3lk')}>
            <Icon k="lock" s={14} />
          </span>
        </button>
      )}
      {els.length || ro ? (
        [...els].reverse().map((e) => {
          const h = hidden(e);
          const nm = nameOf(e, c.art);
          return (
            <div key={e.id} role="button" tabIndex={0} aria-pressed={e.id === s.sel} className={cx('d2layer', e.id === s.sel && 'on', h && 'd3off')} onClick={() => c.st.set({ sel: e.id })} onKeyDown={(x) => x.key === 'Enter' && c.st.set({ sel: e.id })}>
              <span className={cx('d2nm')}>
                {nm}
                {h && <span className={cx('d3hid')}>Hidden · not printed</span>}
              </span>
              {e.lock && (
                <span className={cx('d3lk')} title="Locked">
                  <Icon k="lock" s={14} />
                </span>
              )}
              <button type="button" className={cx('d3ic')} aria-pressed={h} aria-label={`${h ? 'Show' : 'Hide'} ${nm}`} title={h ? 'Show · it will be printed' : 'Hide · stays in the design, not printed'} onClick={(x) => (x.stopPropagation(), toggleHide(c, e.id))}>
                <Icon k={h ? 'eyeoff' : 'eye'} />
              </button>
              {e.k !== 'tpl' && (
                <button type="button" className={cx('d3ic')} aria-label={`Delete ${nm}`} title="Delete (you can undo)" onClick={(x) => (x.stopPropagation(), deleteSel(c, e.id))}>
                  <Icon k="trash" />
                </button>
              )}
            </div>
          );
        })
      ) : (
        <p className={cx('d3sm')} style={{ margin: 0 }}>
          Nothing on this spot yet.
        </p>
      )}
      {nh > 0 && <p className={cx('d3sm')}>Hidden layers stay in your design but are left out of Preview and the print files. Delete removes a layer and you can undo it.</p>}
    </div>
  );
}
