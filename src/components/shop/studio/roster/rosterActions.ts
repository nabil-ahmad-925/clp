import { isLight, type Ctx } from '../actions';
import type { Roster } from '../engine/types';

/**
 * Changes to the names & numbers roster (the design's d3R* actions): each one undoable, none while it's locked.
 */
export function rEdit(c: Ctx, fn: (R: Roster) => void, after?: Parameters<Ctx['st']['edit']>[1]) {
  if (c.st.s.doc.roster.locked) {
    c.toast('The roster is locked. Unlock it to make changes.');
    return false;
  }
  c.st.edit((d) => fn(d.roster), after);
  return true;
}

/** The names' color: the roster's own, else dark ink on a light item. */
export const rosterFill = (c: Ctx) => c.st.s.doc.roster.cfg.fill || (isLight(c) ? '#111111' : '#FFFFFF');

/** The sizes a player can pick: the item's, else the design's apparel run. */
export const rosterSizes = (c: Ctx) => (c.item.sizes.length ? c.item.sizes : /jersey|kit|uniform/i.test(c.item.name) ? ['YXS', 'YS', 'YM', 'YL', 'YXL', 'S', 'M', 'L', 'XL', '2XL', '3XL'] : ['S', 'M', 'L', 'XL', '2XL']);

export function downloadTemplate(c: Ctx) {
  const blob = new Blob(['Size,Name,Number,Initials,Qty\nYM,Ana Silva,7,AS,1\n'], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'names-and-numbers-template.csv';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 500);
  c.toast('Blank roster template downloaded (CSV)');
}
