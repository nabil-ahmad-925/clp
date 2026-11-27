import * as THREE from 'three';
import { jacketSvg } from '../../jacket/jacketSvg';
import { hx } from '../../jacket/palette';
import type { Sel } from '../../types';
import { band, col, tab, torso, tube, type Pt } from '../geo';
import { collarTex, fab, lining, mesh, pair, ribMat, svgTex, tex, type Fabric } from '../tex';
import { VIEWS, type Ctx3D, type Model3D } from '../types';
import { mir } from './kit3d';

/**
 * The varsity jacket in 3D (the design's VIEW3D.models.jacket): body, rib waistband, sleeves with rib cuffs, the knit
 * collar with its stripes, a hood, snaps; textured from the jacket's own front and back drawing (patches, lettering),
 * each part in its material (wool matte, satin gloss, leather-look).
 */
async function make(s: Sel, ctx: Ctx3D) {
  const st = String(s.style || 'classic');
  const zip = st === 'bomber';
  const o = { drop: ['#vj-hood', '#vj-collar'], fn: (r: Element) => void (!zip && r.querySelector('#vj-close')?.querySelectorAll('circle').forEach((e) => e.remove())) };
  const fontCss = (id: string) => ctx.fonts.find((f) => f.id === id)?.css ?? 'Graduate, Rockwell, serif';
  const d = { fontCss, graphics: ctx.graphics, ups: ctx.ups };
  const body = hx(s.bodyCol);
  const [cF, cB] = await Promise.all([svgTex(jacketSvg(s, 'front', { ...d, uid: 'j3f' }), body, o), svgTex(jacketSvg(s, 'back', { ...d, uid: 'j3b' }), body, o)]);
  const tF = tex(cF, 0), tB = tex(cB, 1);
  const bodyK: Fabric = ['wool', 'satin', 'leather'].includes(String(s.bodyMat)) ? (s.bodyMat as Fabric) : 'wool';
  const slvK: Fabric = s.slvMat === 'wool' ? 'wool' : 'leather';
  const MB = pair(bodyK, tF, tB), MS = pair(slvK, tF, tB), MR = pair('rib', tF, tB, { rib: 130 });
  const grp = new THREE.Group();
  grp.name = 'jacket';
  const xnN = 37 / 78.5;
  const q = (ax: number) => Math.min(1, ax / xnN);
  const D = {
    hw: tab([[56, 78.5], [80, 78.5], [100, 82], [131, 84], [172, 79.5], [260, 81.5], [362, 83]]),
    hd: tab([[56, 46], [110, 55], [200, 56], [300, 53.5], [362, 51.5]]),
    xnN,
    neckF: st === 'classic' ? (ax: number) => 62 + 42 * (1 - q(ax)) : st === 'bomber' ? (ax: number) => 62 + 9 * (1 - q(ax) ** 2) : (ax: number) => 62 + 12 * (1 - q(ax) ** 2),
    neckB: (ax: number) => 62 + 5 * (1 - q(ax) ** 2),
    sh: (ax: number) => 62 + ((ax * 78.5 - 37) / 41.5) * 18,
    hem: () => 362,
    mF: st === 'classic' ? 0.93 : st === 'bomber' ? 0.6 : 0.64,
    mB: 0.48,
    B: 46,
    n: 2.7,
  };
  const lin = s.linCol;
  const gT = torso(D);
  grp.add(mesh(gT, MB), mesh(gT, lining(lin), false));
  const wHD = tab([[356, 53], [394, 50.8]]);
  const gW = torso({ flatTop: 356, hem: () => 394, hw: tab([[356, 84.6], [394, 83]]), hd: wHD, xnN: 0, n: 2.7, rows: 8 });
  grp.add(mesh(gW, MR), mesh(gW, lining(lin), false));
  // Sleeves: tapered, a slight forward bend at the elbow, the rib cuff zone at the end.
  const SL: Pt[] = [[140, 108, 0], [116, 110, 0], [97, 150, 2], [90, 200, 5], [82, 250, 9], [71, 322, 12], [66.5, 357, 13]];
  const rN = tab([[0, 31], [0.12, 28.5], [0.4, 26.5], [0.85, 26.3], [1, 25.4]]), rZ = tab([[0, 30], [0.12, 27], [0.4, 24.5], [0.85, 23.5], [1, 22.5]]);
  const zone = (_t: number, p: THREE.Vector3) => (420 - p.y * 100 >= 323 ? 1 : 0);
  [SL, mir(SL)].forEach((P) => {
    const g = tube(P, rN, rZ, { segs: 80, zone, cap0: 0.09 });
    grp.add(mesh(g, MS.concat(MR)), mesh(g, lining(lin), false));
  });
  // The knit collar along the neck opening, with the stripes.
  const rim = gT.userData.rim as THREE.Vector3[];
  if (rim.length > 4) {
    const cc = hx(s.collarCol);
    const mat = ribMat(cc, { map: collarTex(cc, Number(s.stripes) || 0, hx(s.stripe1, '#C9A24B'), hx(s.stripe2, '#F4F2EC')), rib: 260 });
    const B = st === 'classic' ? { closed: false, startFront: 1, gap: 0.012, h: (t: number) => 6 + 11 * Math.sin(Math.PI * t) ** 0.8, lean: () => 0.5, curl: 0.22, off: -0.5 } : st === 'bomber' ? { closed: true, startFront: 1, h: () => 14, lean: () => 0.12, curl: 0.05, off: -0.5 } : { closed: true, startFront: 1, h: () => 5, lean: () => 0.25, off: -0.4 };
    grp.add(mesh(band(rim, { rep: 1, ...B }), mat));
  }
  if (st === 'hooded') {
    const g = new THREE.SphereGeometry(1, 56, 28, Math.PI - 0.95, Math.PI + 1.9, 0, Math.PI * 0.84);
    const h = new THREE.Group();
    const out = mesh(g, fab(bodyK, null, 0, { color: col(body) }));
    h.add(out, mesh(g, lining(lin), false));
    h.scale.set(0.47, 0.5, 0.44);
    h.position.set(0, (420 - 66) / 100, -0.24);
    h.rotation.x = -0.62;
    grp.add(h);
  }
  // Snaps: small domed buttons down the front.
  if (!zip) {
    const sc = s.snapCol === 'match' ? null : hx(s.snapCol);
    const mat = sc ? new THREE.MeshStandardMaterial({ color: col(sc), metalness: /#1A1A1A/i.test(sc) ? 0.45 : 0.92, roughness: 0.28, envMapIntensity: 1.3 }) : new THREE.MeshStandardMaterial({ color: col(body, 0.12), roughness: 0.5 });
    const sg = new THREE.SphereGeometry(0.054, 24, 14);
    [124, 162, 200, 238, 276, 314, 348, 377].forEach((Y) => {
      const m = mesh(sg, mat);
      m.scale.z = 0.42;
      m.position.set(0.03, (420 - Y) / 100, (Y > 356 ? wHD(Y) + 1.6 : D.hd(Y)) / 100 + 0.006);
      grp.add(m);
    });
  }
  return grp;
}

export const jacket3d: Model3D = {
  label: 'Varsity Jacket',
  home: { az: -0.32, el: 1.46 },
  views: VIEWS,
  limits: { minEl: 0.95, maxEl: 1.78 },
  frame: () => ({ t: [0, 2.1, 0], size: [3.4, 4.1], floor: 0.02, blob: [3.8, 2.1], shadow: 3.6 }),
  make,
};
