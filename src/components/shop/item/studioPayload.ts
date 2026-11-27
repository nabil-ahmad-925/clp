import { uploadGuestImage } from '@/content/bulk';
import { uploadImage } from '@/content/partnerSession';
import type { WsItem } from '@/content/wholesale';
import type { WsAsset } from '@/content/wsDrawing';
import { loadStudio, type StudioDoc } from '@/content/wsStudio';
import { guestImage } from '../guestUploads';
import { mockupPng } from '../mockupPng';
import { imageDataUrl } from '../useStudio';
import { boxOf } from '../studio/boxes';
import { hidden } from '../studio/engine/art';
import { rosterLayers, rosterPieces } from '../studio/engine/roster';
import { mockSvg } from '../studio/engine/svgOut';
import { lum } from '../studio/engine/svg';
import type { StudioData, View } from '../studio/engine/types';
import { itemSvg, patOf } from '../studio/look';

/**
 * A studio design as it goes with a quote request or order (the orders Lambda keeps it as `design.studio`, checked by
 * clp-api shared/studio-doc.mjs): its uploads as links (a guest's uploaded with their cart), a mockup of each view
 * that prints (the first player's name and number on the back) and a line for the brief. Null when nothing prints.
 */
export type StudioPayload = { studio: StudioDoc; mockups: { view: string; url: string }[]; line: string };

const cache = new Map<string, Promise<StudioData>>();
/** An item's studio data, loaded once per visit (the page's studio card and the request share it). */
export const studioData = (id: string) => {
  let p = cache.get(id);
  if (!p) {
    p = loadStudio(id);
    cache.set(id, p);
    p.catch(() => cache.delete(id));
  }
  return p;
};

/** The roster's ink: its own color, else dark on a light item. */
export const rosterInk = (d: StudioDoc) => d.doc.roster.cfg.fill || (lum(d.color) > 0.45 ? '#111111' : '#FFFFFF');

/** The views that print: art on them, or the first player's name and number. */
export const printedViews = (data: StudioData, d: StudioDoc) =>
  data.areas.views.filter((v) => (d.doc.els[v.id] ?? []).some((e) => !hidden(e)) || rosterLayers(d.doc.roster, v, 0, data.library.fonts, '#FFFFFF').length > 0);

export const studioUsed = (d: StudioDoc | null) => Boolean(d && Object.values(d.doc.els).some((L) => L.some((e) => !hidden(e))));

async function links(d: StudioDoc): Promise<StudioDoc> {
  const els = Object.fromEntries(await Promise.all(Object.entries(d.doc.els).map(async ([k, L]) => [k, await Promise.all(L.map(async (e) => (e.k === 'img' && e.src ? { ...e, src: await guestImage(e.src) } : e)))])));
  return { ...d, doc: { ...d.doc, els } };
}

/** A view on the item as an SVG (the first player's name and number on it). */
export function viewMockup(item: WsItem, data: StudioData, d: StudioDoc, v: View, asset: (id: string) => WsAsset | undefined) {
  const ro = rosterLayers(d.doc.roster, v, 0, data.library.fonts, rosterInk(d));
  return mockSvg(v, d.doc.els[v.id] ?? [], { lib: data.library, asset }, boxOf(v, item.shape), itemSvg(item.shape, d.color, patOf(data.library, d.look.mat)), ro);
}

export async function picture(svg: string, partner: boolean) {
  try {
    const el = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement as unknown as SVGSVGElement;
    const png = await mockupPng(el, partner ? 1200 : 800);
    return partner ? await uploadImage(png) : await uploadGuestImage(await imageDataUrl(png, 800));
  } catch (err) {
    // The request goes without that picture.
    console.warn('studio mockup', err);
    return '';
  }
}

export async function studioPayload(item: WsItem, d: StudioDoc | null, partner: boolean, asset: (id: string) => WsAsset | undefined): Promise<StudioPayload | null> {
  if (!d || !studioUsed(d)) return null;
  const [data, doc] = await Promise.all([studioData(item.id), links(d)]);
  const views = printedViews(data, doc);
  const urls = await Promise.all(views.map((v) => picture(viewMockup(item, data, doc, v, asset), partner)));
  const M = data.library.methods[d.look.meth]?.name ?? d.look.meth;
  const mat = data.library.materials[d.look.mat]?.name ?? d.look.mat;
  const n = rosterPieces(d.doc.roster);
  const parts = views.map((v) => `${v.name} (${(doc.doc.els[v.id] ?? []).filter((e) => !hidden(e)).length || 'names & numbers'})`);
  const line = `Designed in the studio: ${parts.join(', ')} · ${M} on ${mat.toLowerCase()}${n ? ` · names & numbers for ${d.doc.roster.rows.length} players${d.doc.roster.locked ? ' (locked)' : ''}` : ''}${d.help ? ` · ${d.help.k === 'redraw' ? 'vector redraw' : 'design help'} asked for` : ''}`;
  return { studio: doc, mockups: views.map((v, i) => ({ view: v.name, url: urls[i] })).filter((x) => x.url), line };
}
