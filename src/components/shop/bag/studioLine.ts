import type { StudioDesign } from '@/content/bulk';
import { money, type WsItem } from '@/content/wholesale';
import type { WsAsset } from '@/content/wsDrawing';
import type { StudioDoc } from '@/content/wsStudio';
import { lineKey, type BagLine } from '@/content/wsBag';
import { studioPayload } from '../item/studioPayload';
import type { Price } from '../studio/engine/price';

/**
 * The design studio's Add to Order (the design's d3DoOrder): the design, its mockups uploaded and the studio's price
 * as one line of Quote requests. Sizes come from a locked names & numbers roster; else the quantity, with sizes
 * confirmed on the proof (the line says so). A partner's priced line is an order, anything else a quote.
 */
export type StudioLineIn = { item: WsItem; doc: StudioDoc; price: Price; partner: boolean; colorName: string; sizes: Record<string, number>; asset: (id: string) => WsAsset | undefined };

/** The sizes line as the drawer reads it ("S 4 · M 10"), '' without sizes. Pure. */
export const sizesText = (by: Record<string, number>) =>
  Object.entries(by)
    .filter(([, n]) => n > 0)
    .map(([z, n]) => `${z} ${n}`)
    .join(' · ');

export async function studioLine({ item, doc, price, partner, colorName, sizes, asset }: StudioLineIn): Promise<BagLine> {
  const sp = await studioPayload(item, doc, partner, asset);
  if (!sp) throw new Error('Add something to the design first.');
  const priced = partner && item.price > 0;
  const kind = priced ? 'order' : 'quote';
  const st = sizesText(sizes);
  const styles = Object.entries(sizes)
    .filter(([z, n]) => z !== 'Qty' && n > 0)
    .map(([name, n]) => ({ name, qty: n }));
  const q = price.q;
  const brief = [
    `${item.name} (${item.brand}) · ${colorName} · ${q} pieces${st ? ` (${st})` : ' (sizes to confirm on the proof)'}`,
    sp.line,
    item.price > 0 ? `${kind === 'order' ? 'Order' : 'Estimate'}: ${money(price.total)} (${money(price.each)}/ea${price.setup ? `, incl. ${money(price.setup)} setup` : ''})` : `Price on request (${item.deco[0]})`,
  ].join('\n');
  const design = { base: /^#[0-9A-Fa-f]{6}$/.test(doc.color) ? doc.color : '#111111', logo: '', logoOn: false, wholesaleItem: item.id, studio: sp.studio, studioMockups: sp.mockups } as unknown as StudioDesign;
  return {
    key: lineKey(),
    itemId: item.id,
    kind,
    at: new Date().toISOString(),
    view: { name: item.name, brand: item.brand, color: doc.color, colorName, total: q, sizes: st, art: sp.line.replace(/^Designed in the studio: /, ''), estimate: priced ? Math.round(price.total * 100) / 100 : null, mockup: sp.mockups[0]?.url ?? '', lead: item.lead, studio: true },
    input: {
      itemId: item.id,
      kind,
      styles,
      qty: q,
      priorities: [],
      mode: 'design',
      brief: brief.slice(0, 2000),
      design,
      mockup: sp.mockups[0]?.url ?? '',
    },
  };
}
