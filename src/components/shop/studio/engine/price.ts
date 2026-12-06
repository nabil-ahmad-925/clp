import { breaksOf, tierOf, type WsItem } from '@/content/wholesale';
import { hidden } from './art';
import type { El, Library, Look, View } from './types';

/**
 * The studio's running price (the design's d3Price): the item's price at the quantity's break (one print spot
 * included, as the product page prices it), each extra spot about 12% more, names & numbers per piece, licensed art's
 * royalty, the one-time setup (screen print per color per spot, digitizing per spot) and any design help. Pure.
 */
export const NAMES_EACH = 8;
const EXTRA_SPOT = 0.12;
/** Artwork fees (Programs & pricing › Decoration & fees › Artwork fees): CLP's defaults. */
export const FEES: Fees = { screen: 25, digitizing: 35, vector: { amt: 35, days: 1, on: true }, help: { amt: 45, days: 2, revisions: 2, on: true }, revision: { amt: 15, days: 1 } };
/** The fees the API serves once CLP saved Decoration & fees (an off service isn't offered), else CLP's defaults. */
export type Fees = { screen: number; digitizing: number; vector: { amt: number; days: number; on: boolean }; help: { amt: number; days: number; revisions: number; on: boolean }; revision: { amt: number; days: number } };

export type Help = { k: 'redraw' | 'design'; rev?: number } | null;
export type Price = {
  q: number;
  base: number;
  spots: number;
  extra: number;
  nn: number;
  roy: number;
  royPct: number;
  each: number;
  setup: number;
  setupWhat: string;
  help: { n: string; amt: number; days: number }[];
  helpTotal: number;
  total: number;
  wrap: boolean;
  next: [number, number] | null;
};

export function priceOf(item: WsItem, lib: Library, views: View[], els: Record<string, El[]>, look: Look, q: number, rosterPieces: number, help: Help, fees: Fees = FEES): Price {
  const wrap = Boolean(views[0]?.wrap);
  const base = item.price * tierOf(item, q);
  const vis = views.flatMap((v) => (els[v.id] ?? []).filter((e) => !hidden(e) && e.k !== 'tpl').map((e) => [v, e] as const));
  const spots = new Set(vis.map(([v]) => v.id)).size;
  const extra = wrap ? 0 : Math.max(0, spots - 1) * base * EXTRA_SPOT;
  const nn = rosterPieces ? NAMES_EACH : 0;
  const libs = [...new Set(vis.filter(([, e]) => e.lib).map(([, e]) => e.lib))].map((id) => lib.licensed.find((l) => l.id === id)).filter(Boolean);
  const royPct = libs.reduce((s, l) => s + (parseFloat(l!.roy) || 0), 0);
  const roy = ((base + extra) * royPct) / 100;
  let setup = 0;
  let setupWhat = '';
  if (!wrap && look.meth === 'screen') {
    views.forEach((v) => {
      const colors = new Set<string>();
      (els[v.id] ?? [])
        .filter((e) => !hidden(e) && e.k !== 'tpl')
        .forEach((e) => {
          colors.add(e.k === 'art' ? `art${e.lib || e.a}` : e.k === 'img' ? 'img' : e.fill || '#FFFFFF');
          if (e.stroke) colors.add(e.stroke);
        });
      setup += colors.size * fees.screen;
    });
    setupWhat = `Screen setup · one time ($${fees.screen} per color per spot)`;
  } else if (!wrap && (look.meth === 'emb' || look.meth === 'puff')) {
    setup = spots * fees.digitizing;
    setupWhat = `Digitizing · one time ($${fees.digitizing} per spot)`;
  }
  const helpRows: Price['help'] = [];
  if (help?.k === 'redraw' && fees.vector.on) helpRows.push({ n: 'Vector redraw · clean up your logo', amt: fees.vector.amt, days: fees.vector.days });
  if (help?.k === 'design' && fees.help.on) {
    helpRows.push({ n: `Design help · ${fees.help.revisions} revisions included`, amt: fees.help.amt, days: fees.help.days });
    if (help.rev) helpRows.push({ n: `Extra revisions × ${help.rev}`, amt: fees.revision.amt * help.rev, days: help.rev * fees.revision.days });
  }
  const helpTotal = helpRows.reduce((s, x) => s + x.amt, 0);
  const each = base + extra + nn + roy;
  const next = breaksOf(item).find(([n]) => n > q);
  return { q, base, spots, extra, nn, roy, royPct, each, setup, setupWhat, help: helpRows, helpTotal, total: each * q + setup + helpTotal, wrap, next: next ? [next[0], item.price * next[1]] : null };
}
