import type { WsItem } from '@/content/wholesale';
import type { Font } from '../../studio/engine/types';
import { jacketSvg, type JacketCtx } from '../jacket/jacketSvg';
import { kitRosCheck, kitCounts, kitSum } from '../kit/check';
import { kitDefaults, kitFit } from '../kit/defaults';
import { kitPrice } from '../kit/price';
import { kitSvg } from '../kit/kitSvg';
import type { BuilderDef, BUpload, Sel } from '../types';
import { priceOf, type BPrice } from './price';
import { defaultsOf, fitDraft, sizesOf } from './sel';
import { sizeCounts } from './sizes';
import { stepSummary } from './summary';

/**
 * Each builder's own engine by its model (the jacket's, the soccer kit's): its defaults, a saved draft fitted to it,
 * its price, its pieces by size, each step's line and its drawing. Everything else (steps, cards, swatches, the review
 * and the request) is shared. Pure.
 */
export type DrawCtx = JacketCtx & { fonts: Font[] };
const isKit = (T: BuilderDef) => T.model === 'kit';

export const unitOf = (T: BuilderDef) => (T.model === 'kit' ? 'kit' : T.model === 'tent' ? 'tent' : T.model === 'jacket' ? 'jacket' : 'piece');
export const defaultsFor = (T: BuilderDef) => (isKit(T) ? kitDefaults(T) : defaultsOf(T));
export const fitFor = (T: BuilderDef, saved: Sel | null) => (isKit(T) ? kitFit(T, saved) : fitDraft(T, saved));
export const priceFor = (T: BuilderDef, s: Sel, item: WsItem, ups: BUpload[]): BPrice => (isKit(T) ? kitPrice(T, s, item, ups) : priceOf(T, s, item.price));
export const countsFor = (T: BuilderDef, s: Sel) => (isKit(T) ? kitCounts(s) : sizeCounts(s, sizesOf(T)));

/** Each step's line; the kit's names step counts its roster's problems. */
export function summaryFor(T: BuilderDef, s: Sel, id: string, ups: BUpload[], fonts: Font[]) {
  if (!isKit(T)) return stepSummary(T, s, id, unitOf(T));
  return kitSum(T, s, id, ups, id === 'names' ? kitRosCheck(T, s, fonts).err : 0);
}

/** Its picture, front or back ('' for a builder without a drawing yet). */
export function drawFor(T: BuilderDef, s: Sel, side: 'front' | 'back', d: DrawCtx) {
  if (T.model === 'jacket') return jacketSvg(s, side, d);
  if (T.model === 'kit') return kitSvg(s, side, d);
  return '';
}
