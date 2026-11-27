import type { El, Font, Roster, RosterRow, View } from './types';
import { measureEm, textSvg } from './text';

/**
 * Names & numbers (the design's v16 roster): the roster's settings and rows, reading a pasted list or a CSV, checking
 * every row, and the layers one player's name, number and initials make on each view, at their real size. Pure.
 */
export const newRoster = (): Roster => ({
  cfg: { name: true, num: true, init: false, nameAt: 'above', numBack: true, numFront: false, numSleeve: false, initAt: 'cuff', font: 'Saira Condensed', fill: '', stroke: '', arch: false, maxName: 12, lo: 0, hi: 99, meth: 'htv' },
  rows: [],
  dupOK: false,
  checked: false,
  locked: false,
  trimmed: 0,
  log: [],
});

export const rosterPieces = (r?: Roster | null) => (r?.rows.length ? r.rows.reduce((s, x) => s + (x.q || 0), 0) : 0);

/** How wide a name can print on a back of this size (inches). */
export const nameRoom = (z: string) => (/^Y(XS|S|M)$/.test(z) ? 9 : /^Y/.test(z) ? 10 : /^(XS|S|M)$/.test(z) ? 10.5 : /^(L|XL)$/.test(z) ? 11.5 : 12.5);
/** The view a name and number go on (the full back, never the yoke or neck). */
export const backView = (views: View[]) => views.find((v) => /back/i.test(v.name) && !/upper|neck|yoke/i.test(v.name));

/** Rows from a pasted list or CSV: a header row names the columns, else each cell is read for what it looks like. */
export function parseRoster(txt: string, sizes: string[]): { rows: RosterRow[]; trimmed: number } {
  const lines = String(txt).replace(/\r/g, '').split('\n').filter((l) => l.trim());
  let trimmed = 0;
  if (!lines.length) return { rows: [], trimmed };
  const split = (l: string) => (l.includes('\t') ? l.split('\t') : l.split(/[,;]/));
  let map: (keyof RosterRow | null)[] | null = null;
  const head = split(lines[0]).map((x) => x.trim().toLowerCase());
  if (head.some((x) => /^(size|name|player|player name|number|no\.?|#|initials?|qty|quantity)$/.test(x))) {
    map = head.map((x) => (/size/.test(x) ? 'sz' : /name|player/.test(x) ? 'nm' : /number|^no|#/.test(x) ? 'no' : /init/.test(x) ? 'ini' : /qty|quant/.test(x) ? 'q' : null));
    lines.shift();
  }
  const norm = (x: string) => String(x).trim().toUpperCase().replace(/^XXL$/, '2XL').replace(/^XXXL$/, '3XL').replace(/^Y-?/, 'Y');
  const isSize = (x: string) => sizes.includes(norm(x)) || /^(Y?(XXS|XS|S|M|L|XL|XXL|XXXL|\dXL)|SMALL|MEDIUM|LARGE|MED|SM|LG)$/i.test(String(x).trim());
  const rows = lines.map((l) => {
    const cells = split(l);
    const o: RosterRow = { sz: '', nm: '', no: '', ini: '', q: 1 };
    const set = (k: keyof RosterRow, v: string) => {
      const t = String(v).trim().replace(/\s+/g, ' ');
      if (t !== String(v)) trimmed++;
      if (k === 'q') o.q = parseInt(t) || 1;
      else o[k] = t;
    };
    if (map) cells.forEach((v, i) => map![i] && String(v).trim() !== '' && set(map![i]!, v));
    else
      cells.forEach((v) => {
        const t = String(v).trim();
        if (!t) return;
        if (!o.sz && isSize(t)) set('sz', v);
        else if (o.no === '' && /^\d{1,3}$/.test(t)) set('no', v);
        else if (!o.nm) set('nm', v);
        else if (!o.ini && /^[A-Za-z.]{1,4}$/.test(t)) set('ini', v);
        else if (/^\d+$/.test(t)) set('q', v);
      });
    if (o.sz && sizes.includes(norm(o.sz))) o.sz = norm(o.sz);
    return o;
  });
  return { rows, trimmed };
}

/** Two strings' edit distance (2 once they differ by more than one letter). */
export function lev(a: string, b: string) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 1) return 2;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

export type RowIssue = { lv: 'r' | 'w'; f: keyof RosterRow; m: string };
export type RosterCheck = { iss: RowIssue[][]; err: number; warn: number; caps: boolean; by: Record<string, number>; tot: number; dupN: number };

/** Every row checked (the design's d3RosCheck): sizes offered, names that print and fit the back, numbers, duplicates. */
export function checkRoster(R: Roster, sizes: string[], views: View[], fonts: Font[]): RosterCheck {
  const c = R.cfg;
  const rows = R.rows;
  const iss: RowIssue[][] = rows.map(() => []);
  const add = (i: number, lv: 'r' | 'w', f: keyof RosterRow, m: string) => iss[i].push({ lv, f, m });
  const bv = backView(views);
  rows.forEach((x, i) => {
    if (!x.sz) add(i, 'r', 'sz', 'Pick a size');
    else if (sizes.length && !sizes.includes(x.sz)) add(i, 'r', 'sz', `Size “${x.sz}” isn’t offered (${sizes[0]} to ${sizes[sizes.length - 1]})`);
    if (c.name) {
      if (!x.nm) add(i, 'r', 'nm', 'Name is empty');
      else {
        const bad = [...new Set(x.nm.replace(/[A-Za-zÀ-ÖØ-öø-ÿ'’ .-]/g, ''))];
        if (bad.length) add(i, 'r', 'nm', `Can’t print ${bad.map((b) => `“${b}”`).join(' ')} in a name`);
        if (x.nm.length > c.maxName) add(i, 'r', 'nm', `${x.nm.length} letters; the most for this spot is ${c.maxName}`);
        else if (bv && x.sz) {
          const h = /^Y/.test(x.sz) ? 1.5 : 2;
          // Letters 2 in tall (1.5 in youth) are about 0.7 of the font size; condensed to 65% at most.
          const wIn = ((measureEm(fonts, c.font, x.nm) * h) / 0.7) * 0.65;
          const av = Math.min(nameRoom(x.sz), bv.w - 1);
          if (wIn > av) add(i, 'r', 'nm', `Too wide for a ${x.sz} back even condensed: ${wIn.toFixed(1)} in, fits ${av} in. Shorten it or pick a narrower font.`);
        }
      }
    }
    if (c.num) {
      if (x.no === '') add(i, 'r', 'no', 'Number is empty');
      else if (!/^\d+$/.test(x.no)) add(i, 'r', 'no', 'Numbers only (0–9)');
      else if (+x.no < c.lo || +x.no > c.hi) add(i, 'r', 'no', `Number must be ${c.lo} to ${c.hi}`);
    }
    if (c.init) {
      if (!x.ini) add(i, 'r', 'ini', 'Initials are empty');
      else if (!/^[A-Za-z]{1,3}$/.test(x.ini.replace(/\./g, ''))) add(i, 'r', 'ini', 'Initials: 1 to 3 letters');
    }
    if (!(x.q >= 1)) add(i, 'r', 'q', 'Quantity must be at least 1');
  });
  const dups: Record<string, number[]> = {};
  if (c.num) rows.forEach((x, i) => /^\d+$/.test(x.no) && (dups[x.no] ??= []).push(i));
  Object.entries(dups).forEach(([n, ix]) => {
    if (ix.length < 2) return;
    ix.forEach((i) => (R.dupOK ? add(i, 'w', 'no', `#${n} is used ${ix.length} times (allowed)`) : add(i, 'r', 'no', `#${n} is also on row ${ix.filter((j) => j !== i).map((j) => j + 1).join(', ')}`)));
  });
  if (c.name)
    rows.forEach((x, i) =>
      rows.forEach((y, j) => {
        if (j <= i || !x.nm || !y.nm) return;
        const a = x.nm.toLowerCase();
        const b = y.nm.toLowerCase();
        if (a === b) {
          add(i, 'w', 'nm', `Same name as row ${j + 1}`);
          add(j, 'w', 'nm', `Same name as row ${i + 1}`);
        } else if (Math.min(a.length, b.length) >= 4 && lev(a, b) === 1) {
          add(i, 'w', 'nm', `Looks like “${y.nm}” on row ${j + 1}. Typo?`);
          add(j, 'w', 'nm', `Looks like “${x.nm}” on row ${i + 1}. Typo?`);
        }
      }),
    );
  const names = rows.map((x) => x.nm).filter((n) => /[A-Za-z]/.test(n || ''));
  const up = names.filter((n) => n === n.toUpperCase()).length;
  const caps = c.name && up > 0 && up < names.length;
  if (caps) {
    const maj = up >= names.length - up;
    rows.forEach((x, i) => {
      if (!x.nm || !/[A-Za-z]/.test(x.nm)) return;
      if ((x.nm === x.nm.toUpperCase()) !== maj) add(i, 'w', 'nm', maj ? 'Not in capitals like the others' : 'In capitals; the others aren’t');
    });
  }
  const by: Record<string, number> = {};
  rows.forEach((x) => x.sz && (by[x.sz] = (by[x.sz] || 0) + (x.q || 0)));
  const flat = iss.flat();
  return { iss, err: flat.filter((x) => x.lv === 'r').length, warn: flat.filter((x) => x.lv === 'w').length, caps, by, tot: rosterPieces(R), dupN: Object.values(dups).filter((a) => a.length > 1).length };
}

/**
 * One player's layers on a view (the design's d3RosEls): on the back, the name (above or below, arched when asked)
 * and the number at their real height (8 in adult, 6 in youth; 10 in on a full wrap), condensed to fit the back; a
 * front or sleeve number; initials on the cuff or hem.
 */
export function rosterLayers(R: Roster | null | undefined, v: View, ri: number, fonts: Font[], fill: string): El[] {
  if (!R || !R.rows.length) return [];
  const row = R.rows[Math.min(ri, R.rows.length - 1)];
  if (!row) return [];
  const c = R.cfg;
  const n = v.name.toLowerCase();
  const out: El[] = [];
  const youth = /^Y/.test(row.sz || '');
  const isBack = /back/.test(n) && !/upper|neck|yoke/.test(n);
  const isFront = /front/.test(n) && !/youth/.test(n);
  const isSl = /left sleeve/.test(n);
  const mk = (text: string, hIn: number, x: number, capTop: number, arc = 0, room = 0) => {
    const e: El = { id: `ro${out.length}`, k: 'text', text, font: c.font, fill: c.fill || fill, stroke: c.stroke || null, ow: 4, arc, rot: 0, x: 0, y: 0, w: 0 };
    let t = textSvg(e, fonts);
    const boxH = hIn / t.cap;
    let wIn = (boxH * t.W) / t.H;
    if (room && wIn > room) {
      e.sx = Math.max(0.65, room / wIn);
      t = textSvg(e, fonts);
      wIn = (boxH * t.W) / t.H;
    }
    e.w = wIn / v.w;
    const top = capTop - t.ct * boxH;
    e.x = x;
    e.y = (top + boxH / 2) / v.h;
    out.push(e);
    return capTop + hIn;
  };
  if (isBack) {
    let y = Math.max(0.8, v.h * 0.06);
    const nm = c.name && row.nm ? row.nm : '';
    const no = c.num && c.numBack && row.no !== '' ? String(row.no) : '';
    const nh = youth ? 1.5 : 2;
    const room = Math.min(nameRoom(row.sz || 'L'), v.w - 1);
    const big = youth ? 6 : v.wrap ? 10 : 8;
    const numH = nm ? Math.min(big, v.h - y - nh - 1.6) : Math.min(big, v.h - y - 1);
    if (c.nameAt === 'above') {
      if (nm) y = mk(nm, nh, 0.5, y, c.arch ? 30 : 0, room) + 0.6;
      if (no) mk(no, numH, 0.5, y);
    } else {
      if (no) y = mk(no, numH, 0.5, y) + 0.6;
      if (nm) mk(nm, nh, 0.5, y, c.arch ? -30 : 0, room);
    }
  }
  if (isFront && c.num && c.numFront && row.no !== '') mk(String(row.no), Math.min(4, v.h * 0.3), 0.5, v.h * 0.45);
  if (isSl && c.num && c.numSleeve && row.no !== '') mk(String(row.no), Math.min(3, v.h * 0.55), 0.5, v.h * 0.15);
  if (c.init && row.ini) {
    if (c.initAt === 'cuff' && isSl) mk(row.ini.toUpperCase(), Math.min(1, v.h * 0.12), 0.5, v.h * 0.7);
    if (c.initAt === 'hem' && isFront) mk(row.ini.toUpperCase(), 1, 0.2, v.h * 0.86);
  }
  return out;
}
