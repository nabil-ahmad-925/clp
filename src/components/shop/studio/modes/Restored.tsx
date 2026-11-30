'use client';

import { cx } from '../cx';
import Icon from '../Icon';
import { ago } from '../panels/MyDesigns';

/**
 * Draft restored (the design's d3rs): the studio opened on the draft kept earlier. Start Fresh empties it (one Undo
 * brings it back); × dismisses. It goes away on the first change.
 */
export default function Restored({ at, fresh, close }: { at: number; fresh: () => void; close: () => void }) {
  return (
    <div className={cx('d3rs')} role="status">
      <span>
        Draft restored · <b>saved {ago(at)}</b>
      </span>
      <span className={cx('sp')} />
      <button type="button" className={cx('d3btn l')} onClick={fresh}>
        Start Fresh
      </button>
      <button type="button" className={cx('d3ic')} aria-label="Dismiss" onClick={close}>
        <Icon k="x" />
      </button>
    </div>
  );
}
