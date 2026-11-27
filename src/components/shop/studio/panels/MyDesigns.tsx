'use client';

import { SHAPES } from '@/content/wholesale';
import { cx } from '../cx';
import Icon from '../Icon';
import type { Ctx } from '../actions';
import { itemSvg } from '../look';

/** My designs (the design's list under Uploads): each saved design with its item, layers and when; Open or Delete. */
export const ago = (t: number) => {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
};

export default function MyDesigns({ c }: { c: Ctx }) {
  const { list, loading, current } = c.drafts;
  const nameOf = (id: string) => c.all.find((x) => x.id === id) ?? (c.item.id === id ? c.item : null);
  return (
    <>
      <div className={cx('d2sub')}>My designs</div>
      {loading ? (
        <div className={cx('d3myd')} aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className={cx('d3prow')} style={{ height: 64, background: '#F4F3EF', borderRadius: 10 }} />
          ))}
        </div>
      ) : list.length ? (
        <div className={cx('d3myd')}>
          {list.map((d) => {
            const it = nameOf(d.itemId);
            if (!it) return null;
            const cur = d.key === current;
            return (
              <div key={d.key} className={cx('d3prow', cur && 'cur')}>
                <span className={cx('d2mini')} data-nozoom dangerouslySetInnerHTML={{ __html: itemSvg(SHAPES[it.shape] ? it.shape : 'tee', d.color, '') }} />
                <span className={cx('nm')}>
                  <b>{d.name}</b>
                  <span>
                    {it.name} · {d.layers} {d.layers === 1 ? 'layer' : 'layers'} · saved {ago(d.updated)}
                  </span>
                  {cur && <em>Open now</em>}
                </span>
                {cur ? (
                  <button type="button" className={cx('d3btn l')} onClick={c.drafts.rename}>
                    Rename
                  </button>
                ) : (
                  <>
                    <button type="button" className={cx('d3btn l')} onClick={() => c.drafts.open(d)}>
                      Open
                    </button>
                    <button type="button" className={cx('d3ic')} aria-label={`Delete ${d.name}`} title="Delete" onClick={() => c.drafts.remove(d)}>
                      <Icon k="trash" />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className={cx('d3sm')} style={{ margin: 0 }}>
          Nothing saved yet. Your work saves on its own as you design.
        </p>
      )}
    </>
  );
}
