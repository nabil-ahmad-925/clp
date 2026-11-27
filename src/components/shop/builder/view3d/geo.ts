import * as THREE from 'three';

/**
 * The 3D view's geometry (the design's v3Tab, v3W, v3Col, v3UV, v3Finish, v3Torso, v3Tube, v3Band): smooth profiles,
 * the drawing's 400 × 420 canvas in metres, and the garment surfaces. Every garment surface carries two projected UV
 * sets (uv: the front drawing, uv1: the back drawing, mirrored), so the builder's own 2D art wraps the 3D shape.
 */
export type Pt = [number, number] | [number, number, number];
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Cubic Hermite through the points with Catmull-Rom tangents: smooth silhouettes, no flat spots. */
export function tab(T: [number, number][]) {
  const n = T.length;
  const m = T.map((_, i) => {
    const a = T[Math.max(0, i - 1)];
    const b = T[Math.min(n - 1, i + 1)];
    return b[0] === a[0] ? 0 : (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (x: number) => {
    if (x <= T[0][0]) return T[0][1];
    if (x >= T[n - 1][0]) return T[n - 1][1];
    let i = 1;
    while (T[i][0] < x) i++;
    const [a, b] = [T[i - 1], T[i]];
    const h = b[0] - a[0];
    const t = (x - a[0]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m[i - 1] + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * h * m[i];
  };
}
export const w3 = (X: number, Y: number, Z = 0) => new THREE.Vector3((X - 200) / 100, (420 - Y) / 100, Z / 100);
export function col(h: unknown, dk = 0) {
  const c = new THREE.Color();
  try {
    c.set(typeof h === 'string' && /^#[0-9A-Fa-f]{6}$/.test(h) ? h : '#777777');
  } catch {
    c.set('#777777');
  }
  if (dk) c.multiplyScalar(1 - dk);
  return c;
}
const uvOf = (p: THREE.Vector3, F: number[], B: number[]) => {
  const X = p.x * 100;
  const Y = 420 - p.y * 100;
  F.push((200 + X) / 400, 1 - Y / 420);
  B.push((200 - X) / 400, 1 - Y / 420);
};
type Outward = (g: THREE.BufferGeometry) => [number, THREE.Vector3];
function finish(pos: number[], F: number[], B: number[], G: (number[] | undefined)[], outward?: Outward) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(F, 2));
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(B, 2));
  const idx: number[] = [];
  G.forEach((L, gi) => {
    if (!L?.length) return;
    g.addGroup(idx.length, L.length, gi);
    for (const x of L) idx.push(x);
  });
  g.setIndex(idx);
  g.computeVertexNormals();
  if (outward) {
    const [vi, dir] = outward(g);
    const nv = new THREE.Vector3().fromBufferAttribute(g.attributes.normal as THREE.BufferAttribute, vi);
    if (nv.dot(dir) < 0) {
      const I = g.index!.array as Uint32Array;
      for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
      g.index!.needsUpdate = true;
      g.computeVertexNormals();
    }
  }
  g.computeBoundingSphere();
  return g;
}

export type TorsoDef = {
  N?: number; rows?: number; n?: number; flatTop?: number; hem: (ax: number) => number; hw: (y: number) => number; hd: (y: number) => number; xnN: number;
  neckF?: (ax: number) => number; neckB?: (ax: number) => number; sh?: (ax: number) => number; mF?: number; mB?: number; B?: number; cx?: number; cz?: number;
};
/** A torso: superellipse cross-sections; the top pinches into a rounded shoulder and opens into a neck hole (its rim). */
export function torso(D: TorsoDef) {
  const N = D.N || 128;
  const RT = D.flatTop != null ? 0 : 16;
  const RB = D.rows || 30;
  const e = 2 / (D.n || 2.6);
  const R = RT + RB + 1;
  const pos: number[] = [], F: number[] = [], Bk: number[] = [], GF: number[] = [], GB: number[] = [];
  const rimF: { p: THREE.Vector3; u: number }[] = [], rimB: { p: THREE.Vector3; u: number }[] = [];
  for (let j = 0; j < N; j++) {
    const u = (j / N) * 2 * Math.PI;
    const c = Math.cos(u), s = Math.sin(u);
    const xn = Math.sign(c) * Math.abs(c) ** e, zn = Math.sign(s) * Math.abs(s) ** e;
    const ax = Math.abs(xn);
    const front = s >= 0;
    const cl: [number, number][] = [];
    if (D.flatTop != null) {
      const Ya = D.flatTop, Yb = D.hem(ax);
      for (let i = 0; i < R; i++) cl.push([Ya + ((Yb - Ya) * i) / (R - 1), 1]);
    } else {
      let Ys: number, phi0 = 0;
      const Bh = D.B!;
      if (ax < D.xnN) {
        const q = Math.sqrt(Math.max(0, 1 - (ax / D.xnN) ** 2));
        const mt = Math.min(0.98, (front ? D.mF! : D.mB!) * q);
        const Yt = front ? D.neckF!(ax) : D.neckB!(ax);
        phi0 = Math.asin(mt);
        Ys = Yt - Bh * (1 - Math.cos(phi0));
      } else Ys = D.sh!(ax);
      for (let i = 0; i <= RT; i++) {
        const ph = phi0 + (Math.PI / 2 - phi0) * (1 - Math.cos(((i / RT) * Math.PI) / 2));
        cl.push([Ys + Bh * (1 - Math.cos(ph)), Math.sin(ph)]);
      }
      const Y1 = Ys + Bh, Yh = D.hem(ax);
      for (let i = 1; i <= RB; i++) cl.push([Y1 + ((Yh - Y1) * i) / RB, 1]);
    }
    cl.forEach(([Y, m], i) => {
      const p = w3(200 + D.hw(Y) * xn + (D.cx || 0), Y, D.hd(Y) * m * zn + (D.cz || 0));
      pos.push(p.x, p.y, p.z);
      uvOf(p, F, Bk);
      if (i === 0 && ax < D.xnN && D.flatTop == null) (front ? rimF : rimB).push({ p, u });
    });
  }
  for (let j = 0; j < N; j++) {
    const j2 = (j + 1) % N;
    const L = Math.sin(((j + 0.5) / N) * 2 * Math.PI) > 0 ? GF : GB;
    for (let i = 0; i < R - 1; i++) {
      const a = j * R + i, b = j2 * R + i, c2 = j * R + i + 1, d = j2 * R + i + 1;
      L.push(a, c2, b, b, c2, d);
    }
  }
  const g = finish(pos, F, Bk, [GF, GB], () => [Math.round(N / 4) * R + R - 2, new THREE.Vector3(0, 0, 1)]);
  rimF.sort((a, b) => a.u - b.u);
  rimB.sort((a, b) => a.u - b.u);
  g.userData.rim = rimF.map((x) => x.p).concat(rimB.map((x) => x.p));
  return g;
}

type TubeOpt = { segs?: number; ring?: number; cap?: number; cap0?: number; zone?: (t: number, p: THREE.Vector3) => number };
/** A tube along a centre line (drawing coordinates), elliptical: rN in the drawing plane, rZ in depth. */
export function tube(pts: Pt[], rN: (t: number) => number, rZ: (t: number) => number, o: TubeOpt = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => w3(p[0], p[1], p[2] || 0)), false, 'centripetal');
  const S = o.segs || 64, Rg = o.ring || 40;
  const pos: number[] = [], F: number[] = [], Bk: number[] = [];
  const G: number[][] = [];
  const Zr = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= S; i++) {
    const t = i / S;
    const c = curve.getPointAt(t), T = curve.getTangentAt(t);
    const Zv = Zr.clone().sub(T.clone().multiplyScalar(Zr.dot(T))).normalize();
    const Nv = new THREE.Vector3().crossVectors(Zv, T).normalize();
    let a = rN(t) / 100, b = rZ(t) / 100;
    if (o.cap && t > 1 - o.cap) {
      const f = Math.sqrt(Math.max(0, 1 - ((t - (1 - o.cap)) / o.cap) ** 2));
      a *= f;
      b *= f;
    }
    if (o.cap0 && t < o.cap0) {
      const f = Math.max(0.02, Math.sqrt(Math.max(0, 1 - ((o.cap0 - t) / o.cap0) ** 2)));
      a *= f;
      b *= f;
    }
    for (let k = 0; k < Rg; k++) {
      const an = (k / Rg) * 2 * Math.PI;
      const p = c.clone().addScaledVector(Nv, Math.cos(an) * a).addScaledVector(Zv, Math.sin(an) * b);
      pos.push(p.x, p.y, p.z);
      uvOf(p, F, Bk);
    }
  }
  for (let i = 0; i < S; i++) {
    const tm = (i + 0.5) / S;
    const z = o.zone ? o.zone(tm, curve.getPointAt(tm)) : 0;
    for (let k = 0; k < Rg; k++) {
      const k2 = (k + 1) % Rg;
      const gi = z * 2 + (Math.sin(((k + 0.5) / Rg) * 2 * Math.PI) < 0 ? 1 : 0);
      (G[gi] ??= []).push(i * Rg + k, i * Rg + k2, (i + 1) * Rg + k, i * Rg + k2, (i + 1) * Rg + k2, (i + 1) * Rg + k);
    }
  }
  const mid = Math.round(S / 2);
  return finish(pos, F, Bk, G, (g) => {
    const vi = mid * Rg + Math.round(Rg / 4);
    return [vi, new THREE.Vector3().fromBufferAttribute(g.attributes.position as THREE.BufferAttribute, vi).sub(curve.getPointAt(mid / S))];
  });
}

type BandOpt = { closed?: boolean; segs?: number; startFront?: number; h: (t: number) => number; lean: (t: number) => number; curl?: number; off?: number; rep?: number; gap?: number };
/** A knit band along a rim (collars): u along the rim, v across the band. */
export function band(rim: THREE.Vector3[], o: BandOpt) {
  const curve = new THREE.CatmullRomCurve3(rim, Boolean(o.closed), 'centripetal');
  const S = o.segs || 120, V = 8;
  const pts = curve.getSpacedPoints(S);
  const c0 = new THREE.Vector3();
  rim.forEach((p) => c0.add(p));
  c0.multiplyScalar(1 / rim.length);
  let i0 = 0;
  if (o.startFront) {
    let best = -1e9;
    pts.forEach((p, i) => {
      const sc = p.z - Math.abs(p.x) * 3;
      if (sc > best) [best, i0] = [sc, i];
    });
  }
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = o.closed ? S : S + 1;
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const t = i / S;
    const p = pts[(i0 + i) % S];
    const out = new THREE.Vector3(p.x - c0.x, 0, p.z - c0.z).normalize();
    const h = o.h(t) / 100, ln = o.lean(t);
    for (let k = 0; k <= V; k++) {
      const v = k / V;
      const d = up.clone().multiplyScalar(Math.cos(ln)).addScaledVector(out, Math.sin(ln));
      const q = p.clone().addScaledVector(d, h * v).addScaledVector(out, (o.curl || 0) * h * v * v).addScaledVector(out, (o.off || 0) / 100);
      pos.push(q.x, q.y, q.z);
      uv.push(t * (o.rep || 1), v);
    }
  }
  for (let i = 0; i < S; i++) {
    const i2 = o.closed ? (i + 1) % S : i + 1;
    if (!o.closed && i2 >= n) break;
    const tm = (i + 0.5) / S;
    if (o.gap && (tm < o.gap || tm > 1 - o.gap)) continue;
    for (let k = 0; k < V; k++) {
      const a = i * (V + 1) + k, b = i2 * (V + 1) + k;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
