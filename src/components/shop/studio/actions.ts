import type { WsItem } from '@/content/wholesale';
import type { WsAsset } from '@/content/wsDrawing';
import type { Wholesale } from '../wholesaleStore';
import { aspectOf, nameOf, type ArtCtx } from './engine/art';
import { ZONES, tplGen } from './engine/templates';
import type { CheckCtx } from './engine/checks';
import type { RosterCheck } from './engine/roster';
import { lum } from './engine/svg';
import type { El, StudioData, View, Zone } from './engine/types';
import type { StudioBrand } from '../useStudio';
import { newId, type Studio } from './useStudioState';

/**
 * What every part of the studio reads (the item, its studio data, the state and the drawing context), and the
 * design's actions on layers: add text, a text style, a graphic, brand or licensed art, an upload; layouts; templates
 * and colorways; align, flip, order, duplicate, lock; delete; hide. Each is one undo step.
 */
export type Ctx = {
  item: WsItem;
  data: StudioData;
  st: Studio;
  art: ArtCtx;
  ws: Wholesale;
  /** The partner's brand (kit colors and fonts, uploads), or a guest's. */
  brand: StudioBrand;
  partner: boolean;
  /** The other live items (Products). */
  all: WsItem[];
  /** Carry this design over to another item. */
  switchTo: (it: WsItem) => void;
  /** The designs saved for this brand (this browser's for a guest, the account's for a partner). */
  drafts: Drafts;
  /** The item's colors: [hex, name]. */
  colors: [string, string][];
  toast: (m: string) => void;
  /** What the print check reads (the look, item color, type, quantity, roster problems). */
  chk: CheckCtx;
  /** The roster checked, when it has rows. */
  rc: RosterCheck | null;
  /** A player's name and number layers on a view (the one being edited by default). */
  rosterEls: (v: View, ri?: number) => El[];
  /** The product page's quantities by size (to compare with the roster), and putting the roster's there. */
  page: { by: Record<string, number>; tot: number } | null;
  fillPage: (by: Record<string, number>) => void;
  /** A short bar with Undo after a delete (the design's d3UndoBar). */
  undoBar: (m: string) => void;
};

export type SavedDraft = { key: string; itemId: string; name: string; color: string; updated: number; layers: number };
export type Drafts = { list: SavedDraft[]; loading: boolean; current: string; open: (d: SavedDraft) => void; remove: (d: SavedDraft) => void; rename: () => void };

/** The design's light check: a light item color (or a template's light primary) wants dark ink. */
export const isLight = (c: Ctx) => (c.st.wrap ? lum(c.st.tpl?.cols.Primary ?? '#FFFFFF') > 0.45 : lum(c.st.s.color) > 0.45);
const ink = (c: Ctx) => (isLight(c) ? '#111111' : '#FFFFFF');

export function addEl(c: Ctx, e: Omit<El, 'id' | 'x' | 'y' | 'rot'> & Partial<Pick<El, 'x' | 'y'>>) {
  const v = c.st.view;
  const el: El = { rot: 0, x: 0.5, y: 0.4, ...e, id: newId() } as El;
  c.st.edit((d) => (d.els[v.id] = [...(d.els[v.id] ?? []), el]), { sel: el.id, mode: 'design' });
}

export const addText = (c: Ctx, text: string, w: number, font: string) => addEl(c, { k: 'text', text, w, font, fill: ink(c), y: 0.6 });
export const addStyle = (c: Ctx, id: string) => {
  const s = c.data.library.textStyles.find((x) => x.id === id);
  if (!s) return;
  addEl(c, { k: 'text', ...c.data.library.textBase, ...s.p, text: s.t, w: s.w, fill: ink(c) });
};
export const addGfx = (c: Ctx, g: string) => addEl(c, { k: 'gfx', g, w: 0.3, fill: ink(c) });
export const addArt = (c: Ctx, a: string) => addEl(c, { k: 'art', a, w: 0.45 });
export const addLicensed = (c: Ctx, lib: string) => addEl(c, { k: 'art', lib, w: 0.45 });
/** An uploaded picture as a layer: its height for a width of 1 read from the image. */
export async function addUpload(c: Ctx, a: WsAsset) {
  if (!a.src) return;
  const ar = await new Promise<number>((ok) => {
    const im = new Image();
    im.onload = () => ok(im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1);
    im.onerror = () => ok(1);
    im.src = a.src!;
  });
  addEl(c, { k: 'img', src: a.src, ar, px: a.px, file: a.name, w: 0.5 });
}

/** Change the selected layer (one undo step). */
export function setSel(c: Ctx, patch: Partial<El>) {
  const { view, s } = c.st;
  if (!s.sel) return;
  c.st.edit((d) => (d.els[view.id] = (d.els[view.id] ?? []).map((e) => (e.id === s.sel ? { ...e, ...patch } : e))));
}

export function deleteSel(c: Ctx, id = c.st.s.sel) {
  const { view, els, s } = c.st;
  const e = els.find((x) => x.id === id);
  if (!e) return;
  c.st.edit((d) => (d.els[view.id] = (d.els[view.id] ?? []).filter((x) => x.id !== id)), s.sel === id ? { sel: null } : undefined);
  c.undoBar(`Deleted ${nameOf(e, c.art)}`);
}

export function toggleHide(c: Ctx, id: string) {
  const { view, els } = c.st;
  const e = els.find((x) => x.id === id);
  if (!e) return;
  const hid = !(e.hid || e.op === 0);
  c.st.edit((d) => (d.els[view.id] = (d.els[view.id] ?? []).map((x) => (x.id === id ? { ...x, hid, op: x.op === 0 ? 1 : x.op } : x))));
  c.toast(hid ? 'Hidden · stays in your design, won’t be printed' : 'Showing · this layer will be printed');
}

/** The arrange buttons (the design's d2Do): centre, to top, left chest, flip, forward, backward, duplicate, lock. */
export function arrange(c: Ctx, v: 'cx' | 'cy' | 'top' | 'lc' | 'flip' | 'fwd' | 'back' | 'dup' | 'lock') {
  const { view, s, els } = c.st;
  const e = els.find((x) => x.id === s.sel);
  if (!e) return;
  const i = els.indexOf(e);
  const already: Record<string, string> = { cx: 'Already centered across', cy: 'Already centered down', top: 'Already at the top', fwd: 'Already in front of everything on this spot', back: 'Already behind everything on this spot' };
  const topY = (e.w * aspectOf(e, c.art) * view.w) / view.h / 2;
  if ((v === 'cx' && e.x === 0.5) || (v === 'cy' && e.y === 0.5) || (v === 'top' && Math.abs(e.y - topY) < 1e-6) || (v === 'fwd' && i === els.length - 1) || (v === 'back' && i === 0)) return c.toast(already[v]);
  let sel = s.sel;
  c.st.edit((d) => {
    const L = (d.els[view.id] = [...(d.els[view.id] ?? [])]);
    const k = L.findIndex((x) => x.id === e.id);
    const x = { ...L[k] };
    if (v === 'cx') x.x = 0.5;
    else if (v === 'cy') x.y = 0.5;
    else if (v === 'top') x.y = topY;
    else if (v === 'lc') Object.assign(x, { w: Math.min(x.w, 4 / view.w), x: 0.72, y: 0.18 });
    else if (v === 'flip') x.flip = !x.flip;
    else if (v === 'lock') x.lock = !x.lock;
    L[k] = x;
    if (v === 'fwd') L.splice(k, 2, L[k + 1], x);
    if (v === 'back') L.splice(k - 1, 2, x, L[k - 1]);
    if (v === 'dup') {
      const copy = { ...x, id: newId(), x: Math.min(0.9, x.x + 0.06), y: Math.min(0.9, x.y + 0.06) };
      L.push(copy);
      sel = copy.id;
    }
  });
  if (sel !== s.sel) c.st.set({ sel });
}

/** Layouts (the design's d2Layout): replace what's on the spots they use; dark ink on a light item. */
export function layout(c: Ctx, id: string) {
  const views = c.data.areas.views;
  const art = c.ws.lg ? { k: 'art' as const, a: c.ws.lg } : null;
  const fill = ink(c);
  const idx = (re: RegExp) => views.findIndex((v) => re.test(v.name));
  const put = (d: { els: Record<string, El[]> }, i: number, list: Partial<El>[]) => i >= 0 && views[i] && (d.els[views[i].id] = list.filter(Boolean).map((e) => ({ id: newId(), rot: 0, x: 0.5, y: 0.5, w: 0.5, ...e }) as El));
  c.st.edit(
    (d) => {
      if (id === 'crest') put(d, Math.max(0, idx(/left chest/i)), [art ? { ...art, w: 0.8 } : { k: 'gfx', g: 'crest', fill, w: 0.8 }]);
      else if (id === 'big') {
        put(d, 0, [art ? { ...art, y: 0.35, w: 0.6 } : { k: 'gfx', g: 'crest', fill, y: 0.35, w: 0.6 }]);
        put(d, idx(/back/i), [{ k: 'text', text: 'PLAYER', font: 'Graduate', fill, y: 0.15, w: 0.7 }, { k: 'text', text: '10', font: 'Graduate', fill, y: 0.5, w: 0.45 }]);
      } else if (id === 'stack') put(d, 0, [art ? { ...art, y: 0.32, w: 0.45 } : { k: 'gfx', g: 'crest', fill, y: 0.32, w: 0.45 }, { k: 'text', text: 'TEAM NAME', font: 'Montserrat', fill, y: 0.72, w: 0.8 }]);
      else if (id === 'sleeve') {
        put(d, 0, [art ? { ...art, y: 0.35, w: 0.5 } : { k: 'gfx', g: 'crest', fill, y: 0.35, w: 0.5 }]);
        put(d, idx(/sleeve/i), [{ k: 'gfx', g: 'star', fill: '#DCBD7D', w: 0.7 }]);
      }
    },
    { sel: null },
  );
  c.toast('Layout applied · undo to go back');
}

/** A template on every panel (the design's d3ApplyTpl): one locked layer per color zone, under the art. */
/** `tid`: CLP's own template it's picked as (Design library), kept for its name and zone names; `t` is its pattern. */
export function applyTemplate(c: Ctx, t: string, p: number, cols: Record<Zone, string>, tid?: string) {
  const views = c.data.areas.views;
  c.st.edit(
    (d) => {
      views.forEach((v: View) => {
        const rest = (d.els[v.id] ?? []).filter((e) => e.k !== 'tpl');
        const vh = (100 * v.h) / v.w;
        const z = tplGen(t, 100, vh, v.name, p);
        d.els[v.id] = ZONES.filter((k) => z[k]).map((k) => ({ id: newId(), k: 'tpl', t, ...(tid ? { tid } : {}), p, z: k, pn: v.name, vh, fill: cols[k], x: 0.5, y: 0.5, w: 1, rot: 0, lock: true }) as El).concat(rest);
      });
    },
    { sel: null },
  );
}

export const removeTemplate = (c: Ctx) => c.st.edit((d) => Object.keys(d.els).forEach((k) => (d.els[k] = d.els[k].filter((e) => e.k !== 'tpl'))), { sel: null });

/** One zone's color on every panel. */
export const zoneColor = (c: Ctx, z: Zone, fill: string) => c.st.edit((d) => Object.keys(d.els).forEach((k) => (d.els[k] = d.els[k].map((e) => (e.k === 'tpl' && e.z === z ? { ...e, fill } : e)))));
