'use client';

import { useMemo } from 'react';
import { colorsOf, type WsItem } from '@/content/wholesale';
import type { StudioBrand } from '../useStudio';
import type { Wholesale } from '../wholesaleStore';
import type { Ctx, Drafts } from './actions';
import { isLight } from './actions';
import { FEES, priceOf } from './engine/price';
import { checkRoster, rosterLayers, rosterPieces } from './engine/roster';
import type { StudioData, View } from './engine/types';
import type { Studio } from './useStudioState';

/**
 * Everything the studio's parts read, worked out once per change: the drawing context, the print check's, the roster
 * check and its layers, and the price (the roster sets the quantity when it has players).
 */
export type CtxIn = { item: WsItem; all: WsItem[]; data: StudioData; st: Studio; ws: Wholesale; brand: StudioBrand; drafts: Drafts; page: Ctx['page']; fillPage: Ctx['fillPage']; switchTo: Ctx['switchTo']; toast: Ctx['toast']; undoBar: Ctx['undoBar'] };

export function useStudioCtx(p: CtxIn) {
  const { data, st, ws, item } = p;
  const s = st.s;
  const colors = useMemo<[string, string][]>(() => {
    const list = colorsOf(item);
    return list.length ? list : data.library.palette.map((h) => [h, h]);
  }, [item, data.library.palette]);
  const art = useMemo(() => ({ lib: data.library, asset: ws.asset }), [data.library, ws.asset]);
  const rc = useMemo(() => (s.doc.roster.rows.length ? checkRoster(s.doc.roster, item.sizes, data.areas.views, data.library.fonts) : null), [s.doc.roster, item.sizes, data.areas.views, data.library.fonts]);
  const rn = rosterPieces(s.doc.roster);
  const q = rn || s.qty;
  const fees = data.fees ?? FEES;
  const chk = useMemo(() => ({ ...art, look: s.look, itemColor: s.color, type: data.areas.type, qty: q, rosterErrors: rc?.err, vectorFee: fees.vector.on ? fees.vector : undefined }), [art, s.look, s.color, data.areas.type, q, rc, fees.vector]);
  const price = useMemo(() => priceOf(item, data.library, data.areas.views, s.doc.els, s.look, q, rn, s.help, fees), [item, data, s.doc.els, s.look, q, rn, s.help, fees]);
  return useMemo(() => {
    const base = { ...p, art, chk, rc, colors, partner: p.brand.partner };
    const c = base as Ctx;
    c.rosterEls = (v: View, ri = s.rp) => rosterLayers(s.doc.roster, v, ri, data.library.fonts, s.doc.roster.cfg.fill || (isLight(c) ? '#111111' : '#FFFFFF'));
    return { c, price };
  }, [p, art, chk, rc, colors, s.rp, s.doc.roster, data.library.fonts, price]);
}
