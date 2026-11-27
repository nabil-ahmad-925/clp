import type { WsItem } from '@/content/wholesale';
import { guestImage } from '../guestUploads';
import { countsFor, drawFor, fitFor, priceFor, summaryFor } from '../builder/engine/model';
import { forItem } from '../builder/engine/sel';
import { fontCssOf } from '../builder/jacket/fonts';
import type { BuilderDef, Sel } from '../builder/types';
import type { BuilderDoc } from '../builder/useBuilderState';
import type { StudioData } from '../studio/engine/types';
import { picture } from './studioPayload';

/**
 * A product builder design as it goes with a quote request (clp-api shared/builder-doc.mjs checks it as
 * `design.builder`): every choice, its uploads as links (a guest's uploaded with their cart), a picture of the front
 * and the back, each step's line for the brief and the price it showed. Pure but for the uploads.
 */
export type BuilderPayload = { builder: { tid: string; sel: Sel; ups: { id: string; file: string; src: string }[]; name: string }; mockups: { view: string; url: string }[]; line: string; grand: number; counts: Record<string, number> };

export async function builderPayload(item: WsItem, data: StudioData, d: BuilderDoc, partner: boolean): Promise<BuilderPayload | null> {
  if (!data.builder || d.tid !== data.builder.id) return null;
  const T: BuilderDef = forItem(data.builder, item.sizes);
  const sel = fitFor(T, d.sel);
  const ups = await Promise.all(d.ups.map(async (u) => ({ ...u, src: await guestImage(u.src) })));
  const fonts = data.library.fonts;
  const draw = (side: 'front' | 'back') => drawFor(T, sel, side, { fontCss: fontCssOf(fonts), graphics: data.library.graphics, ups, uid: `rq${side}`, fonts });
  const sides = T.model === 'jacket' || T.model === 'kit' ? (['front', 'back'] as const) : [];
  const urls = await Promise.all(sides.map((s) => picture(draw(s), partner)));
  const lines = T.steps.filter((s) => s.id !== 'review').map((s) => `${s.n}: ${summaryFor(T, sel, s.id, ups, fonts)}`);
  const p = priceFor(T, sel, item, ups);
  return {
    builder: { tid: T.id, sel: { ...sel, lines, total: Math.round(p.grand * 100) / 100, each: Math.round(p.each * 100) / 100, qty: p.q }, ups, name: `${item.name} design` },
    mockups: sides.map((s, i) => ({ view: s, url: urls[i] })).filter((m) => m.url),
    line: `Built in the ${T.name}: ${lines.join(' · ')}${sel.sample ? ' · sample first' : ''}`,
    grand: p.grand,
    counts: countsFor(T, sel),
  };
}
