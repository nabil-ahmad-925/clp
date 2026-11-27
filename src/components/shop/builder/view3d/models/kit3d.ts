import * as THREE from 'three';
import { hx } from '../../jacket/palette';
import { colsOf, gkColsOf, kitPlayer, kitSvg } from '../../kit/kitSvg';
import type { Sel } from '../../types';
import { band, tab, torso, tube, type Pt } from '../geo';
import { lining, mesh, pair, ribMat, svgTex, tex } from '../tex';
import { VIEWS, type Ctx3D, type Model3D } from '../types';

/**
 * The soccer kit in 3D (the design's VIEW3D.models.kit): jersey, sleeves (long for keepers), collar band, shorts and
 * socks, textured from the kit's own front and back drawing, so patterns, crest, sponsors, names and numbers carry over.
 */
export const mir = (P: Pt[]): Pt[] => P.map((p) => [400 - p[0], p[1], p[2] || 0]);

async function make(s: Sel, ctx: Ctx3D) {
  const pl = kitPlayer(s);
  const gk = pl.gk && s.gk === '1';
  const C = gk ? gkColsOf(s) : colsOf(s);
  const d = { fonts: ctx.fonts, ups: ctx.ups };
  const [cF, cB] = await Promise.all([svgTex(kitSvg(s, 'front', { ...d, uid: 'k3f' }), C.Primary), svgTex(kitSvg(s, 'back', { ...d, uid: 'k3b' }), C.Primary)]);
  const M = pair('poly', tex(cF, 0), tex(cB, 1));
  const grp = new THREE.Group();
  grp.name = 'kit';
  const wm = s.fit === 'womens';
  const cut = String(s.cut || 'crew');
  const xnN = 30 / 74.5;
  const q = (ax: number) => Math.min(1, ax / xnN);
  const gT = torso({
    hw: tab(wm ? [[10, 74.5], [28, 74.5], [92, 78.5], [150, 69.5], [200, 72.5], [234, 77.5]] : [[10, 74.5], [28, 74.5], [60, 77.5], [92, 79], [160, 78.5], [234, 77.5]]),
    hd: tab([[10, 38], [60, 45], [150, 45.5], [234, 43]]),
    xnN,
    neckF: cut === 'vneck' ? (ax) => 16 + 33 * (1 - q(ax)) : cut === 'polo' ? (ax) => 16 + 10 * (1 - q(ax) ** 2) : (ax) => 16 + 14 * (1 - q(ax) ** 2),
    neckB: (ax) => 16 + 5 * (1 - q(ax) ** 2),
    sh: (ax) => 16 + ((ax * 74.5 - 30) / 44.5) * 12,
    hem: (ax) => 234 + 7 * (1 - ax * ax),
    mF: cut === 'vneck' ? 0.9 : cut === 'polo' ? 0.5 : 0.58,
    mB: 0.42,
    B: 34,
    n: 2.5,
  });
  grp.add(mesh(gT, M), mesh(gT, lining(C.Primary), false));
  const coll = s.collarCol === 'match' || !s.collarCol ? C.Trim : hx(s.collarCol);
  const rim = gT.userData.rim as THREE.Vector3[];
  if (rim.length > 4) {
    const pol = cut === 'polo';
    grp.add(mesh(band(rim, { closed: !pol, startFront: 1, gap: pol ? 0.035 : 0, h: () => (pol ? 12 : 4.5), lean: () => (pol ? 1.05 : 0.2), curl: pol ? 0.35 : 0, off: -0.4, rep: 1 }), ribMat(coll, { rib: 220 })));
  }
  // Sleeves follow the drawing: short, short (women's) or long; keepers get long sleeves.
  const long = s.slv === 'long' || gk;
  const SL: Pt[] = long ? [[258, 62, 0], [285, 56, 0], [303, 80, 2], [315, 130, 5], [324, 180, 7], [331, 224, 8]] : wm ? [[258, 62], [283, 54], [300, 68], [312, 88], [318, 105]] : [[258, 62], [284, 54], [302, 70], [316, 94], [323.5, 117]];
  const rN = tab(long ? [[0, 29], [0.2, 25.5], [0.6, 19.5], [1, 15.5]] : wm ? [[0, 29], [0.3, 24], [1, 21.5]] : [[0, 30], [0.3, 26], [1, 24.4]]);
  const rZ = tab(long ? [[0, 27], [0.2, 23], [0.6, 17.5], [1, 14]] : wm ? [[0, 27], [0.3, 21.5], [1, 19]] : [[0, 27], [0.3, 23], [1, 21]]);
  [SL, mir(SL)].forEach((P) => {
    const g = tube(P, rN, rZ, { segs: long ? 80 : 48, cap0: long ? 0.07 : 0.13 });
    grp.add(mesh(g, M), mesh(g, lining(C.Primary), false));
  });
  // Shorts: a hip shell and two legs.
  const sb = s.shorts === 'match' ? C.Primary : hx(s.shortsCol, C.Primary);
  const gH = torso({ flatTop: 247, hem: () => 320, hw: tab([[247, 70.5], [320, 77.5]]), hd: tab([[247, 43], [320, 46]]), xnN: 0, n: 2.4, rows: 10 });
  grp.add(mesh(gH, M), mesh(gH, lining(sb), false));
  const LG: Pt[] = [[160, 292], [157, 324], [153.5, 353]];
  const lN = tab([[0, 40], [1, 37]]), lZ = tab([[0, 38], [1, 34.5]]);
  [LG, mir(LG)].forEach((P) => {
    const g = tube(P, lN, lZ, { segs: 16 });
    grp.add(mesh(g, M), mesh(g, lining(sb), false));
  });
  // Socks stand either side, feet turned out, as in the 2D preview.
  const sk = s.socks === 'match' ? C.Primary : hx(s.socksCol, C.Primary);
  const SK: Pt[] = [[73, 251], [73, 300], [73, 345], [72.5, 368], [67, 388], [52, 398.5], [33, 401]];
  const kN = tab([[0, 23], [0.5, 22.5], [0.66, 21], [0.78, 15], [0.88, 12.2], [1, 11.5]]);
  const kZ = tab([[0, 21], [0.5, 20], [0.66, 19.5], [0.78, 17], [0.88, 15.5], [1, 13.5]]);
  [SK, mir(SK)].forEach((P) => {
    const g = tube(P, kN, kZ, { segs: 70, cap: 0.07 });
    grp.add(mesh(g, M), mesh(g, lining(sk), false));
  });
  return grp;
}

export const kit3d: Model3D = {
  label: 'Soccer Kit',
  home: { az: -0.34, el: 1.47 },
  views: VIEWS,
  limits: { minEl: 0.95, maxEl: 1.78 },
  frame: () => ({ t: [0, 2.02, 0], size: [4.1, 4.3], floor: 0.045, blob: [5.6, 2.6], shadow: 4.6 }),
  make,
};
