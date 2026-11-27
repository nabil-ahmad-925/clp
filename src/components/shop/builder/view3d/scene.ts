import * as THREE from 'three';
import { clamp } from './geo';

/**
 * The viewer's stage (the design's v3Env, v3Blob and lights): a soft studio environment for reflections, a key light
 * with soft shadows, a rim light, a shadow-only floor and a contact shadow under the product.
 */
export const BG = '#F4F3F0';

function env(R: THREE.WebGLRenderer) {
  const pm = new THREE.PMREMGenerator(R);
  const sc = new THREE.Scene();
  const g = new THREE.SphereGeometry(10, 32, 16);
  const top = new THREE.Color('#ffffff'), bot = new THREE.Color('#6f6a62');
  const p = g.attributes.position;
  const cols: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const c = bot.clone().lerp(top, clamp((p.getY(i) / 10 + 1) / 2, 0, 1) ** 0.7);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const box = (w: number, h: number, x: number, y: number, z: number, k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sc.add(m);
  };
  box(6, 5, -5, 4, 6, 2.6);
  box(5, 4, 6, 2.5, 4, 1.5);
  box(9, 2.4, 0, 4, -7.5, 2);
  box(12, 12, 0, 9.6, 0, 1.25);
  const t = pm.fromScene(sc, 0.04).texture;
  pm.dispose();
  g.dispose();
  return t;
}

function blobTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.55)');
  g.addColorStop(0.45, 'rgba(0,0,0,.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function stage(R: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  try {
    scene.environment = env(R);
  } catch {}
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8070, 0.18));
  const key = new THREE.DirectionalLight(0xffffff, 1.0);
  key.position.set(-3, 12, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.04;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 30 });
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 0.38);
  rim.position.set(5, 6, -6);
  scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.42 }));
  blob.rotation.x = -Math.PI / 2;
  scene.add(blob);
  return { scene, key, floor, blob };
}
