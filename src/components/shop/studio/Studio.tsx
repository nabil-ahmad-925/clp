'use client';

import { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { dropCarried, takeCarried } from './carry';
import { cx } from './cx';
import { decorationDefs } from './engine/defs';
import Icon from './Icon';
import PhoneNotice from './phone/PhoneNotice';
import { usePhone } from './phone/usePhone';
import s from './studio.module.css';
import StudioBody, { type BodyProps } from './StudioBody';
import { useStudioData } from './useStudioData';

/**
 * The design studio, full screen over the item's page (the design's ds2): its data from the API (a skeleton while it
 * loads, Retry when it can't), the method and material looks mounted once, the page under it held still. A design
 * carried over from another item (Products › Edit) is fitted to this item's views.
 */
type Props = Omit<BodyProps, 'data' | 'initial' | 'carried'>;

function Skeleton({ close, failed, retry }: { close: () => void; failed: string; retry: () => void }) {
  return (
    <>
      <div className={cx('d2tb')}>
        <span className={cx('t')}>
          <small>DESIGN STUDIO</small>
          <b>Loading…</b>
        </span>
        <span style={{ flex: 1 }} />
        <button type="button" className={cx('d2ib d3x')} onClick={close} aria-label="Close">
          <Icon k="x" s={18} />
        </button>
      </div>
      <nav className={cx('d2rail')} aria-hidden />
      <aside className={cx('d2lp')} aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ height: i ? 56 : 22, borderRadius: 10, background: '#F2F1ED', marginBottom: 12, width: i ? '100%' : '60%' }} />
        ))}
      </aside>
      <div className={cx('d2cv')}>
        {failed ? (
          <div className={cx('d3warn')} role="alert" style={{ maxWidth: 420 }}>
            <b>The studio didn’t load</b>
            {failed}
            <div className={cx('d3wb')}>
              <button type="button" className={cx('d3btn')} onClick={retry}>
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <div className={cx('d2board')} style={{ background: '#F2F1ED' }} aria-busy="true" />
        )}
      </div>
      <aside className={cx('d2rp')} aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ height: i ? 44 : 22, borderRadius: 10, background: '#F2F1ED', marginBottom: 12 }} />
        ))}
      </aside>
      <div className={cx('d2bb')} />
    </>
  );
}

/** On a phone the studio doesn't open (it needs a bigger screen): a note says so, and nothing loads. */
export default function Studio(p: Props) {
  const phone = usePhone();
  return phone ? <PhoneNotice onClose={p.onClose} /> : <StudioScreen {...p} />;
}

function StudioScreen(p: Props) {
  const { data, failed, retry } = useStudioData(p.item.id, p.brand.partner);
  const defs = useMemo(() => decorationDefs(), []);
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => void (document.body.style.overflow = was);
  }, []);
  const carried = useMemo(() => (data ? takeCarried(p.item.id, data.areas.views) : null), [data, p.item.id]);
  useEffect(() => void (carried && dropCarried(p.item.id)), [carried, p.item.id]);
  // Opened by a click, so always in the browser.
  if (typeof document === 'undefined') return null;
  const ready = data && !p.save.loading;
  return createPortal(
    <div className={s.root} role="dialog" aria-modal="true" aria-label={`Design studio · ${p.item.name}`}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden dangerouslySetInnerHTML={{ __html: `<defs>${defs}</defs>` }} />
      {ready ? <StudioBody {...p} data={data} carried={Boolean(carried)} initial={carried ? { ...p.save.doc, doc: carried } : p.save.doc} /> : <Skeleton close={p.onClose} failed={failed} retry={retry} />}
    </div>,
    document.body,
  );
}
