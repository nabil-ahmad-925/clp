import * as THREE from 'three';
import { clamp } from './geo';
import type { Frame, Model3D } from './types';

/**
 * The orbit camera (the design's C, v3Pan, v3Place, v3Go, v3Home, v3FitD, v3Frame): where it looks from (azimuth,
 * elevation, distance) and at, eased toward its goal each frame, kept within the model's limits.
 */
type P = { az: number; el: number; dist: number; tx: number; ty: number; tz: number };
const KEYS = ['az', 'el', 'dist', 'tx', 'ty', 'tz'] as const;
export const angle = (a: number, b: number) => {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return a + d;
};

export class Orbit {
  c: P = { az: 0, el: 1.45, dist: 10, tx: 0, ty: 2, tz: 0 };
  g: P = { ...this.c };
  lim = { minEl: 0.9, maxEl: 1.75, minD: 4, maxD: 18, pan: 1.6 };
  t0 = new THREE.Vector3(0, 2, 0);
  auto = false;
  F: Frame | null = null;
  constructor(public cam: THREE.PerspectiveCamera) {}
  /** The distance that fits the model in view at this aspect. */
  fit(F: Frame) {
    const v = Math.tan((this.cam.fov * Math.PI) / 360);
    return Math.max(F.size[1] / 2 / v * 1.34, F.size[0] / 2 / (v * (this.cam.aspect || 1)) * 1.12);
  }
  frame(F: Frame, M: Model3D, reset: boolean) {
    const keep = this.F && Math.abs(this.g.dist - (this.F.dist ?? 0)) > 1e-3 ? this.g.dist : null;
    F.dist = this.fit(F);
    this.F = F;
    if (!reset && keep == null) this.g.dist = F.dist;
    this.t0.set(...F.t);
    this.lim = { minEl: 0.9, maxEl: 1.75, minD: F.dist * 0.45, maxD: F.dist * 1.7, pan: F.pan || 1.4, ...(M.limits ?? {}) };
    if (reset) {
      this.c = { az: M.home.az, el: M.home.el, dist: F.dist, tx: F.t[0], ty: F.t[1], tz: F.t[2] };
      this.g = { ...this.c };
    }
  }
  /** The window changed size: a camera at the fitted distance stays fitted. */
  refit() {
    if (!this.F) return;
    const old = this.F.dist ?? 0;
    const nd = this.fit(this.F);
    if (Math.abs(this.g.dist - old) < 1e-3) this.g.dist = this.c.dist = nd;
    this.F.dist = nd;
    this.lim.minD = nd * 0.45;
    this.lim.maxD = nd * 1.7;
  }
  rotate(dx: number, dy: number) {
    this.g.az -= dx * 0.0085;
    this.g.el = clamp(this.g.el - dy * 0.0065, this.lim.minEl, this.lim.maxEl);
  }
  tilt(d: number) {
    this.g.el = clamp(this.g.el + d, this.lim.minEl, this.lim.maxEl);
  }
  zoom(k: number) {
    this.g.dist = clamp(this.g.dist * k, this.lim.minD, this.lim.maxD);
  }
  pan(dx: number, dy: number) {
    const { az, el, dist } = this.c;
    const s = dist * 0.0011;
    const R = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
    const U = new THREE.Vector3(-Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az));
    const t = new THREE.Vector3(this.g.tx, this.g.ty, this.g.tz).addScaledVector(R, -dx * s).addScaledVector(U, dy * s);
    const d = t.clone().sub(this.t0);
    if (d.length() > this.lim.pan) t.copy(this.t0).add(d.setLength(this.lim.pan));
    Object.assign(this.g, { tx: t.x, ty: t.y, tz: t.z });
  }
  go(M: Model3D, view: keyof Model3D['views']) {
    const w = M.views[view] ?? M.home;
    this.g.az = angle(this.c.az, w.az);
    this.g.el = clamp(w.el ?? M.home.el, this.lim.minEl, this.lim.maxEl);
    if (w.dist) this.g.dist = w.dist;
  }
  home(M: Model3D) {
    const F = this.F;
    if (!F) return;
    Object.assign(this.g, { az: angle(this.c.az, M.home.az), el: M.home.el, dist: F.dist, tx: F.t[0], ty: F.t[1], tz: F.t[2] });
  }
  /** One step of easing toward the goal; true while it's still moving. */
  step(dt: number, dragging: boolean) {
    if (this.auto && !dragging) this.g.az += dt * 0.42;
    const k = 1 - Math.exp(-dt * 9);
    let moved = false;
    for (const p of KEYS) {
      const d = this.g[p] - this.c[p];
      if (Math.abs(d) > 1e-4) {
        this.c[p] += d * k;
        moved = true;
      } else this.c[p] = this.g[p];
    }
    return moved;
  }
  place() {
    const { az, el, dist, tx, ty, tz } = this.c;
    const s = Math.sin(el);
    this.cam.position.set(tx + dist * s * Math.sin(az), ty + dist * Math.cos(el), tz + dist * s * Math.cos(az));
    this.cam.lookAt(tx, ty, tz);
  }
}
