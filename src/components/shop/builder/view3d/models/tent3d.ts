import * as THREE from 'three';
import type { Sel } from '../../types';
import { col } from '../geo';
import { mesh } from '../tex';
import type { Ctx3D, Model3D } from '../types';
import { canvasTex, draw, ink, tentArt, tentOf, word } from './tentArt';

/**
 * The 10 × 10 ft event tent in 3D (the design's VIEW3D.models.tent): legs, feet, top rails, scissor truss and rafters
 * in the frame's finish; four slightly sagging canopy panels and the valances, printed with the logo; walls printed
 * both sides (a full back wall, half or full side walls).
 */
const H = 2.8, E = 2, PK = 3.95;
const FRAMES: Record<string, { c: string; m: number; r: number }> = { silver: { c: '#C9CDD2', m: 0.85, r: 0.32 }, black: { c: '#1E1E1E', m: 0.5, r: 0.45 }, white: { c: '#F1F1EE', m: 0.1, r: 0.38 } };
const C4: [number, number][] = [[-E, -E], [E, -E], [E, E], [-E, E]];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function bar(a: THREE.Vector3, b: THREE.Vector3, t: number, mat: THREE.Material) {
  const d = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.BoxGeometry(t, d.length(), t), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

function frame(grp: THREE.Group, fm: THREE.Material) {
  C4.forEach(([x, z]) => {
    grp.add(bar(V(x, 0, z), V(x, H, z), 0.075, fm));
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.022, 0.2), fm);
    f.position.set(x, 0.011, z);
    f.castShadow = true;
    grp.add(f, bar(V(x, H - 0.02, z), V(0, PK - 0.22, 0), 0.034, fm));
  });
  for (let i = 0; i < 4; i++) {
    const a = C4[i], b = C4[(i + 1) % 4];
    const P = (k: number, y: number) => V(a[0] + (b[0] - a[0]) * k, y, a[1] + (b[1] - a[1]) * k);
    grp.add(bar(P(0, H - 0.03), P(1, H - 0.03), 0.04, fm));
    for (const [k0, k1] of [[0, 0.5], [0.5, 1]]) grp.add(bar(P(k0, H - 0.48), P(k1, H - 0.04), 0.03, fm), bar(P(k0, H - 0.04), P(k1, H - 0.48), 0.03, fm));
  }
}

/** One canopy panel from two corners to the peak, sagging a little between the rafters. */
function panel(k: number, cm: THREE.Material) {
  const EO = E + 0.06;
  const a = C4[k], b = C4[(k + 1) % 4];
  const c0 = V((b[0] * EO) / E, H, (b[1] * EO) / E), c1 = V((a[0] * EO) / E, H, (a[1] * EO) / E), ap = V(0, PK, 0);
  const n = new THREE.Vector3().subVectors(c1, c0).cross(new THREE.Vector3().subVectors(ap, c0)).normalize();
  if (n.y < 0) n.negate();
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const N = 22;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N; j++) {
      const h = i / N, a2 = j / N;
      const p = c0.clone().lerp(c1, a2).lerp(ap, h);
      p.addScaledVector(n, -0.075 * Math.sin(Math.PI * a2) * Math.sin(Math.PI * Math.min(1, h * 1.15)) * (1 - h));
      pos.push(p.x, p.y, p.z);
      uv.push(0.5 + (a2 - 0.5) * (1 - h), h);
    }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const q0 = i * (N + 1) + j, q2 = q0 + N + 1;
      idx.push(q0, q0 + 1, q2, q0 + 1, q2 + 1, q2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mid = Math.round(N / 2) * (N + 1) + Math.round(N / 2);
  if (new THREE.Vector3().fromBufferAttribute(g.attributes.normal as THREE.BufferAttribute, mid).dot(n) < 0) {
    const I = g.index!.array as Uint16Array;
    for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    g.computeVertexNormals();
  }
  return mesh(g, cm);
}

async function make(s: Sel, ctx: Ctx3D) {
  const t = tentOf(s, ctx);
  const A = await tentArt(t, ctx);
  const name = ctx.partner || 'Your team';
  const grp = new THREE.Group();
  grp.name = 'tent';
  const FR = FRAMES[t.frame] ?? FRAMES.silver;
  const fm = new THREE.MeshStandardMaterial({ color: col(FR.c), metalness: FR.m, roughness: FR.r, envMapIntensity: 1.2 });
  frame(grp, fm);
  const tc = canvasTex(1024, 1024, t.can, (x) => {
    x.fillStyle = 'rgba(0,0,0,.12)';
    x.fillRect(0, 1000, 1024, 24);
    draw(x, A, 512, 700, A?.crest ? 250 : 380, A?.crest ? 265 : 190);
  });
  const cm = new THREE.MeshPhysicalMaterial({ map: tc, roughness: 0.62, sheen: 0.3, sheenRoughness: 0.6, side: THREE.DoubleSide, envMapIntensity: 0.85 });
  for (let k = 0; k < 4; k++) grp.add(panel(k, cm));
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.12, 28), new THREE.MeshStandardMaterial({ color: col(t.can, 0.25), roughness: 0.6 }));
  cap.position.set(0, PK + 0.03, 0);
  cap.castShadow = true;
  grp.add(cap);
  // Valances: printed outside, plain inside.
  const vt = canvasTex(2048, 172, t.val, (x) => {
    x.fillStyle = 'rgba(0,0,0,.18)';
    x.fillRect(0, 160, 2048, 12);
    if (A?.crest) {
      draw(x, A, 1024 - 330, 84, 120, 118);
      word(x, name, 1024 + 70, 86, 74, ink(t.val));
    } else draw(x, A, 1024, 84, 560, 118);
  });
  const vm = new THREE.MeshPhysicalMaterial({ map: vt, roughness: 0.62, sheen: 0.3, sheenRoughness: 0.6 });
  const vi = new THREE.MeshStandardMaterial({ color: col(t.val, 0.2), roughness: 0.8 });
  const VH = 0.34, EO = E + 0.06;
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry) => {
    const f = new THREE.Group();
    const o1 = mesh(new THREE.PlaneGeometry(2 * EO + 0.01, VH), vm);
    o1.position.z = 0.002;
    const o2 = mesh(new THREE.PlaneGeometry(2 * EO + 0.01, VH), vi);
    o2.rotation.y = Math.PI;
    f.add(o1, o2);
    f.position.set(Math.sin(ry) * (E + 0.065), H - VH / 2, Math.cos(ry) * (E + 0.065));
    f.rotation.y = ry;
    grp.add(f);
  });
  // Walls: printed both sides.
  const wall = (w: number, h: number, big: boolean) =>
    canvasTex(1024, Math.round((1024 * h) / w), t.can, (x, c) => {
      if (!A) return;
      if (big && A.crest) {
        draw(x, A, 512, c.height * 0.4, c.height * 0.42, c.height * 0.45);
        word(x, name, 512, c.height * 0.74, 64, ink(t.can));
      } else if (big) draw(x, A, 512, c.height * 0.44, 620, c.height * 0.4);
      else draw(x, A, 512, c.height * 0.42, A.crest ? c.height * 0.36 : 440, c.height * 0.36);
    });
  const sheet = (w: number, h: number, tx: THREE.Texture, pos: THREE.Vector3, ry: number) => {
    const f = new THREE.Group();
    const m = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.7, sheen: 0.25, sheenRoughness: 0.6 });
    const a = mesh(new THREE.PlaneGeometry(w, h), m), b = mesh(new THREE.PlaneGeometry(w, h), m);
    a.position.z = 0.004;
    b.rotation.y = Math.PI;
    b.position.z = -0.004;
    f.add(a, b);
    f.position.copy(pos);
    f.rotation.y = ry;
    return f;
  };
  const WH = H - 0.08;
  if (t.back) grp.add(sheet(2 * E - 0.08, WH, wall(2 * E, WH, true), V(0, 0.04 + WH / 2, -E), 0));
  if (t.sides !== '0') {
    const sh = t.sides === 'half' ? 1.2 : WH;
    const tx = wall(2 * E, sh, false);
    [-1, 1].forEach((sx) => {
      grp.add(sheet(2 * E - 0.08, sh, tx, V(sx * E, 0.04 + sh / 2, 0), Math.PI / 2));
      if (t.sides === 'half') grp.add(bar(V(sx * E, 0.04 + sh, -E), V(sx * E, 0.04 + sh, E), 0.03, fm));
    });
  }
  return grp;
}

const el = 1.34;
export const tent3d: Model3D = {
  label: 'Event Tent',
  home: { az: -0.62, el: 1.2 },
  views: { front: { az: 0, el }, back: { az: Math.PI, el }, left: { az: Math.PI / 2, el }, right: { az: -Math.PI / 2, el } },
  limits: { minEl: 0.42, maxEl: 1.5 },
  frame: () => ({ t: [0, 1.62, 0], size: [6.6, 5.6], floor: 0, blob: [6.4, 6.4], shadow: 4.8, pan: 2 }),
  make,
};
