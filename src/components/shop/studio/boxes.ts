import { SHAPES } from '@/content/wholesale';
import type { View } from './engine/types';

/**
 * Where a view's print area sits on the board (left, top, width, height in %): a print spot over the item's drawing
 * (centred on the site's spot when it has one, else the design's place for that spot's name), a full-wrap panel
 * filling the board at its own proportions. Pure.
 */
const BY_NAME: [RegExp, [number, number, number, number]][] = [
  [/left chest/, [56, 26, 12, 12]],
  [/youth/, [36, 28, 26, 32]],
  [/back neck/, [44, 18, 12, 6]],
  [/upper back|yoke/, [33, 20, 34, 10]],
  [/front|face|panel 1|tongue/, [33, 24, 34, 40]],
  [/back/, [33, 22, 34, 42]],
  [/left sleeve|left side|left leg/, [12, 30, 12, 12]],
  [/right sleeve|right side|right leg/, [76, 30, 12, 12]],
];

export function boxOf(v: View, shape: string): [number, number, number, number] {
  if (v.wrap) {
    const asp = v.w / v.h;
    const bw = asp >= 1 ? 80 : 80 * asp;
    const bh = asp >= 1 ? 80 / asp : 80;
    return [(100 - bw) / 2, (100 - bh) / 2, bw, bh];
  }
  const n = v.name.toLowerCase();
  const named = BY_NAME.find(([re]) => re.test(n))?.[1] ?? [36, 34, 28, 28];
  const P = SHAPES[shape]?.P ?? {};
  const right = /right/.test(n);
  const spot = P[v.spot] ?? (right ? P[n.includes('leg') ? 'leg' : n.includes('side') ? 'side' : 'sleeve'] : undefined);
  // The site's drawing sits in the board's middle 82% (as its photos' logo spots: wsDrawing drawnSpot).
  let [left, top, bw] = named;
  if (spot) {
    const cx = 9 + 0.82 * (right ? 100 - spot[0] : spot[0]);
    const cy = 9 + 0.82 * spot[1];
    bw = Math.max(named[2], Math.min(40, spot[2] * 0.82 * 1.6));
    left = cx - bw / 2;
    top = cy - (bw * v.h) / v.w / 2;
  }
  const bh = Math.min(60, (bw * v.h) / v.w);
  return [Math.max(2, Math.min(98 - bw, left)), Math.max(2, Math.min(98 - bh, top)), bw, bh];
}
