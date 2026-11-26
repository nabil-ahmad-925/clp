/**
 * "Paste a roster" on a Wholesale product page: one player per line, "Name, Number, Size" (commas, tabs or semicolons,
 * as copied from a spreadsheet). It counts the sizes the item comes in and keeps the names and numbers for the design
 * studio's Names & numbers. Pure.
 */
export type RosterRead = {
  /** How many of each of the item's sizes. */
  qty: Record<string, number>;
  /** Names and numbers as the studio keeps them ("NAME, 10" a line). */
  players: string;
  /** Players read, and those whose size the item doesn't come in (or none given). */
  read: number;
  noSize: number;
};

/** The longest list read (a team or a club's season). */
export const ROSTER_MAX = 200;

/** A size as written ("xxl", "Youth M", "2X") in the item's own words, '' when it doesn't come in it. */
export function sizeIn(raw: string, sizes: string[]) {
  const s = raw.trim().toUpperCase().replace(/\s+/g, ' ');
  if (!s) return '';
  const youth = /^(?:YOUTH|Y)\s*/.test(s);
  let core = s.replace(/^(?:YOUTH|Y)\s*/, '').replace(/^ADULT\s*/, '');
  core = { XXS: 'XXS', XXL: '2XL', XXXL: '3XL', XXXXL: '4XL', '2X': '2XL', '3X': '3XL', '4X': '4XL', '5X': '5XL', SMALL: 'S', MEDIUM: 'M', LARGE: 'L', 'X-LARGE': 'XL', XLARGE: 'XL', 'EXTRA LARGE': 'XL' }[core] ?? core;
  const want = youth ? `Y${core}` : core;
  return sizes.find((z) => z.toUpperCase() === want) ?? '';
}

export function readRoster(text: string, sizes: string[]): RosterRead {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.split(/[,\t;]/).map((x) => x.trim()))
    .filter((x) => x[0])
    .slice(0, ROSTER_MAX);
  const qty: Record<string, number> = {};
  let noSize = 0;
  const players: string[] = [];
  for (const [name, num = '', size = ''] of lines) {
    const z = sizeIn(size, sizes);
    if (z) qty[z] = (qty[z] ?? 0) + 1;
    else noSize++;
    players.push(`${name.toUpperCase().slice(0, 20)}, ${num.replace(/[^0-9]/g, '').slice(0, 3)}`);
  }
  return { qty, players: players.join('\n'), read: lines.length, noSize };
}
