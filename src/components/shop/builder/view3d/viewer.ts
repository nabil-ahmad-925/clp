import * as THREE from 'three';
import type { Sel } from '../types';
import { Orbit } from './camera';
import { stage } from './scene';
import { dispose, setAniso } from './tex';
import type { Ctx3D, Model3D } from './types';

/**
 * The 3D viewer (the design's v3Get, v3Loop, v3Apply, v3Run, v3Snap): one WebGL canvas in its host, drag to rotate,
 * right or shift-drag to pan, wheel or pinch to zoom, double-click to reset, arrow keys and plus or minus too. A
 * change of choices rebuilds the model a moment later; the newest build wins and older ones are thrown away. It only
 * draws while something moves.
 */
export type ViewName = keyof Model3D['views'];
type On = { busy: (b: boolean) => void; lost: () => void };

/** WebGL is there (a quick test canvas, released at once). */
export function webglOk() {
  try {
    const c = document.createElement('canvas');
    const g = c.getContext('webgl2') || c.getContext('webgl');
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(g);
  } catch {
    return false;
  }
}

export class Viewer3D {
  R: THREE.WebGLRenderer;
  cam = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
  orbit = new Orbit(this.cam);
  st: ReturnType<typeof stage>;
  M: Model3D | null = null;
  group: THREE.Group | null = null;
  private ptr = new Map<number, { x: number; y: number }>();
  private mode: 'rot' | 'pan' | 'pinch' | null = null;
  private pd = 0;
  private pm = { x: 0, y: 0 };
  private raf = 0;
  private lt = 0;
  private dirty = true;
  private sig = '';
  private tok = 0;
  private busyN = 0;
  private deb: ReturnType<typeof setTimeout> | undefined;
  private ro: ResizeObserver | null = null;

  constructor(private host: HTMLElement, private on: On) {
    this.R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    const R = this.R;
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.toneMapping = THREE.NoToneMapping;
    R.shadowMap.enabled = true;
    R.shadowMap.type = THREE.PCFShadowMap;
    setAniso(Math.min(8, R.capabilities.getMaxAnisotropy()));
    this.st = stage(R);
    const cv = R.domElement;
    cv.tabIndex = 0;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', '3D preview. Drag or use the arrow keys to rotate, plus and minus to zoom.');
    host.appendChild(cv);
    this.listen(cv);
    this.ro = new ResizeObserver(() => this.size());
    this.ro.observe(host);
    this.size();
  }

  private listen(cv: HTMLCanvasElement) {
    const O = this.orbit;
    cv.addEventListener('pointerdown', (e) => {
      cv.focus({ preventScroll: true });
      cv.setPointerCapture(e.pointerId);
      this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.mode = this.ptr.size > 1 ? 'pinch' : e.button === 2 || e.shiftKey || e.ctrlKey || e.metaKey ? 'pan' : 'rot';
      if (this.ptr.size > 1) {
        const [a, b] = [...this.ptr.values()];
        this.pd = Math.hypot(a.x - b.x, a.y - b.y);
        this.pm = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      }
      this.kick();
    });
    cv.addEventListener('pointermove', (e) => {
      const q = this.ptr.get(e.pointerId);
      if (!q) return;
      const dx = e.clientX - q.x, dy = e.clientY - q.y;
      q.x = e.clientX;
      q.y = e.clientY;
      if (this.mode === 'pinch' && this.ptr.size > 1) {
        const [a, b] = [...this.ptr.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (this.pd) O.zoom(this.pd / Math.max(1, d));
        this.pd = d;
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        O.pan(m.x - this.pm.x, m.y - this.pm.y);
        this.pm = m;
      } else if (this.mode === 'pan') O.pan(dx, dy);
      else if (this.mode === 'rot') O.rotate(dx, dy);
      this.kick();
    });
    const up = (e: PointerEvent) => {
      this.ptr.delete(e.pointerId);
      this.mode = this.ptr.size ? (this.ptr.size > 1 ? 'pinch' : 'rot') : null;
      this.pd = 0;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('wheel', (e) => (e.preventDefault(), O.zoom(Math.exp(e.deltaY * 0.0011)), this.kick()), { passive: false });
    cv.addEventListener('dblclick', () => this.home());
    cv.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft') O.g.az += 0.3;
      else if (k === 'ArrowRight') O.g.az -= 0.3;
      else if (k === 'ArrowUp') O.tilt(-0.15);
      else if (k === 'ArrowDown') O.tilt(0.15);
      else if (k === '+' || k === '=') O.zoom(0.88);
      else if (k === '-' || k === '_') O.zoom(1 / 0.88);
      else if (k === '0' || k === 'Home') return void (e.preventDefault(), this.home());
      else return;
      e.preventDefault();
      this.kick();
    });
    cv.addEventListener('webglcontextlost', (e) => (e.preventDefault(), this.on.lost()));
  }

  size() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.R.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    if (this.M) this.orbit.refit();
    this.dirty = true;
    this.kick();
  }
  private loop = (t: number) => {
    this.raf = 0;
    if (!this.host.isConnected) return;
    const dt = Math.min(0.05, this.lt ? (t - this.lt) / 1000 : 0.016);
    this.lt = t;
    const moved = this.orbit.step(dt, Boolean(this.mode));
    if (moved || this.dirty || this.orbit.auto) {
      this.orbit.place();
      this.R.render(this.st.scene, this.cam);
      this.dirty = false;
    }
    if (moved || this.orbit.auto) this.raf = requestAnimationFrame(this.loop);
  };
  kick() {
    if (!this.raf && this.host.isConnected) {
      this.lt = 0;
      this.raf = requestAnimationFrame(this.loop);
    }
  }
  private busy(d: number) {
    this.busyN = Math.max(0, this.busyN + d);
    this.on.busy(this.busyN > 0);
  }
  /** Shows a model with these choices: a new model is framed from home, the same one rebuilt a moment later. */
  show(M: Model3D, s: Sel, ctx: Ctx3D, sig: string) {
    const first = this.M !== M;
    if (!first && sig === this.sig) return;
    this.sig = sig;
    clearTimeout(this.deb);
    const run = () => {
      this.stageFor(M, s, first);
      const tok = ++this.tok;
      this.busy(1);
      M.make(s, ctx)
        .then((g) => {
          if (tok !== this.tok || this.M !== M) return dispose(g);
          if (this.group) {
            this.st.scene.remove(this.group);
            dispose(this.group);
          }
          this.group = g;
          this.st.scene.add(g);
          this.dirty = true;
          this.kick();
        })
        .catch(() => {})
        .finally(() => this.busy(-1));
    };
    if (first) {
      if (this.group) {
        this.st.scene.remove(this.group);
        dispose(this.group);
        this.group = null;
      }
      this.M = M;
      run();
    } else this.deb = setTimeout(run, 110);
  }
  private stageFor(M: Model3D, s: Sel, reset: boolean) {
    const F = M.frame(s);
    this.orbit.frame(F, M, reset);
    const { floor, blob, key } = this.st;
    floor.position.y = F.floor;
    blob.position.set(0, F.floor + 0.002, F.blobZ || 0);
    blob.scale.set(F.blob[0], F.blob[1], 1);
    const k = key.shadow.camera;
    const sh = F.shadow || 4;
    Object.assign(k, { left: -sh, right: sh, top: sh + 1, bottom: -sh + 1 });
    k.updateProjectionMatrix();
    key.target.position.set(0, F.floor, 0);
    this.dirty = true;
    this.kick();
  }
  go(v: ViewName) {
    if (!this.M) return;
    this.orbit.auto = false;
    this.orbit.go(this.M, v);
    this.kick();
  }
  home() {
    if (!this.M) return;
    this.orbit.auto = false;
    this.orbit.home(this.M);
    this.kick();
  }
  setAuto(on: boolean) {
    this.orbit.auto = on;
    this.kick();
  }
  /** The view as a PNG data URL ('' when the browser won't give it). */
  snap() {
    try {
      this.orbit.place();
      this.R.render(this.st.scene, this.cam);
      return this.R.domElement.toDataURL('image/png');
    } catch {
      return '';
    }
  }
  destroy() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.deb);
    this.tok++;
    this.ro?.disconnect();
    dispose(this.group);
    this.st.scene.environment?.dispose();
    this.R.dispose();
    this.R.forceContextLoss();
    this.R.domElement.remove();
  }
}
