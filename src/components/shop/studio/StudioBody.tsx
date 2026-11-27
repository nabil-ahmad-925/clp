'use client';

import { useEffect, useRef, useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import type { StudioDoc } from '@/content/wsStudio';
import type { StudioBrand } from '../useStudio';
import type { Wholesale } from '../wholesaleStore';
import type { Ctx } from './actions';
import BottomBar from './bars/BottomBar';
import PriceBox from './bars/PriceBox';
import TopBar, { type Go } from './bars/TopBar';
import Canvas from './Canvas';
import { carry } from './carry';
import { cx } from './cx';
import DesignHelp from './dialogs/DesignHelp';
import PreCheck from './dialogs/PreCheck';
import SaveName from './dialogs/SaveName';
import type { RosterCheck } from './engine/roster';
import type { StudioData } from './engine/types';
import Icon from './Icon';
import Preview from './modes/Preview';
import PrintFiles from './modes/PrintFiles';
import LeftPanel from './panels/LeftPanel';
import RightPanel from './props/RightPanel';
import RosterCenter from './roster/RosterCenter';
import RosterRight from './roster/RosterRight';
import Rail from './Rail';
import { redIssues, useFinish } from './useFinish';
import { useStudioCtx } from './useStudioCtx';
import { useStudioKeys } from './useStudioKeys';
import type { StudioSave } from './useStudioSave';
import { useStudioState, type Draft, type Tool } from './useStudioState';
import { useToasts } from './useToasts';

/**
 * The studio once its data is in (the design's ds2 grid): the top bar, the tool rail, the open panel, the canvas (or
 * Preview, Print Files, the roster), the right side and the bottom bar; the price breakdown and dialogs over it.
 * Each change is kept (useStudioSave) a moment later.
 */
const NO_ROSTER: RosterCheck = { iss: [], err: 0, warn: 0, caps: false, by: {}, tot: 0, dupN: 0 };
export type Finish = { go: Go; doc: StudioDoc; c: Ctx };
export type BodyProps = { initial: Draft | null; item: WsItem; all: WsItem[]; data: StudioData; ws: Wholesale; brand: StudioBrand; save: StudioSave; start: { color: string; qty: number; tool?: Tool }; page: Ctx['page']; fillPage: Ctx['fillPage']; onFinish: (f: Finish) => void; onClose: () => void; onSwitch: (it: WsItem) => void; onOpen: (itemId: string, key: string) => void };

export default function StudioBody(p: BodyProps) {
  const st = useStudioState(p.data, p.initial, p.start);
  const { s } = st;
  const t = useToasts();
  const [menu, setMenu] = useState(false);
  const [pb, setPb] = useState(false);
  const [dlg, setDlg] = useState<'' | 'save' | 'help'>('');
  const docOf = (): StudioDoc => ({ doc: s.doc, look: s.look, color: s.color, qty: s.qty, help: s.help, name: s.name || `${p.item.name} design` });
  const drafts = { list: p.save.list, loading: p.save.listLoading, current: p.save.current, open: (d: { itemId: string; key: string }) => p.onOpen(d.itemId, d.key), remove: (d: Parameters<StudioSave['remove']>[0]) => void p.save.remove(d).then(() => t.toast(`Deleted ${d.name}`), () => t.toast('Could not delete it. Try again.')), rename: () => setDlg('save') };
  const switchTo = (it: WsItem) => {
    if (!carry(it.id, p.data.areas.views, s.doc)) return t.toast('Your browser blocked carrying the design over. Allow site storage and try again.');
    void p.save.flush().then(() => p.onSwitch(it));
  };
  const { c, price } = useStudioCtx({ item: p.item, all: p.all, data: p.data, st, ws: p.ws, brand: p.brand, drafts, page: p.page, fillPage: p.fillPage, switchTo, toast: t.toast, undoBar: t.undoBar });
  useStudioKeys(c, !dlg);
  const fin = useFinish(c, (go) => p.onFinish({ go, doc: docOf(), c }));

  // Each change kept: only once something differs from what it opened with.
  const { keep } = p.save;
  const opened = useRef('');
  useEffect(() => {
    const d = { doc: s.doc, look: s.look, color: s.color, qty: s.qty, help: s.help, name: s.name || `${p.item.name} design` };
    const now = JSON.stringify(d);
    if (!opened.current) opened.current = now;
    if (now !== opened.current) keep(d);
  }, [s.doc, s.look, s.color, s.qty, s.help, s.name, keep, p.item.name]);
  useEffect(() => p.save.refresh(), [p.save.refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  const ros = s.tool === 'roster' && s.mode === 'design';
  const ck = c.rc ?? NO_ROSTER;
  const center = ros ? <RosterCenter c={c} ck={ck} /> : s.mode === 'design' ? <Canvas c={c} roster={c.rosterEls(st.view)} /> : s.mode === 'preview' ? <Preview c={c} /> : <PrintFiles c={c} />;
  return (
    <>
      <div className={cx('d2tb')}>
        <TopBar c={c} price={price} saved={p.save.saved} menu={menu} setMenu={setMenu} go={fin.go} help={() => setDlg('help')} save={() => setDlg('save')} close={p.onClose} />
      </div>
      <Rail c={c} />
      <aside className={cx('d2lp')}>
        <LeftPanel c={c} />
      </aside>
      <div className={cx('d2cv')}>
        {center}
        {p.save.error && (
          <div className={cx('d3rs')} role="status">
            <span>{p.save.error}</span>
          </div>
        )}
        {t.bar && (
          <div className={cx('d3ub')} role="status">
            <span>{t.bar}</span>
            <button type="button" onClick={() => (st.undo(), t.closeBar())}>
              Undo
            </button>
            <button type="button" className={cx('x')} aria-label="Dismiss" onClick={t.closeBar}>
              <Icon k="x" s={14} />
            </button>
          </div>
        )}
      </div>
      <aside className={cx('d2rp')}>{ros ? <RosterRight c={c} ck={ck} /> : <RightPanel c={c} />}</aside>
      <div className={cx('d2bb')}>
        <BottomBar c={c} price={price} pb={pb} setPb={setPb} />
      </div>
      {pb && <PriceBox c={c} p={price} close={() => setPb(false)} />}
      {fin.pre && <PreCheck c={c} go={fin.pre} red={redIssues(c)} close={fin.cancel} cont={fin.cont} />}
      {dlg === 'save' && (
        <SaveName
          name={s.name || `${p.item.name} design`}
          busy={false}
          close={() => setDlg('')}
          save={(name) => {
            st.set({ name });
            setDlg('');
            // Saved now, once the new name is kept (the effect above).
            setTimeout(() => void p.save.flush().then(() => t.toast(`Saved to My designs as “${name}”`)), 50);
          }}
        />
      )}
      {dlg === 'help' && (
        <DesignHelp
          help={s.help}
          close={() => setDlg('')}
          save={(help) => {
            st.set({ help });
            setDlg('');
            t.toast(help ? `${help.k === 'redraw' ? 'Vector redraw' : 'Design help'} added · in your price breakdown` : 'Design help removed');
          }}
        />
      )}
      {t.msg && (
        <div className={cx('d3toast')} role="status" aria-live="polite">
          {t.msg}
        </div>
      )}
    </>
  );
}
