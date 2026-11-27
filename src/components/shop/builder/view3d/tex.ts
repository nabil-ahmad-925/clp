import * as THREE from 'three';
import { col } from './geo';

/**
 * The 3D view's textures and materials (the design's v3Img … v3Mesh, v3RibMat, v3CollarTex): the builder's 2D drawing
 * cleaned of its painted shading (the lights do that now) and rasterized, its edges bled so seams never show empty
 * pixels; rib knit and noise bumps; a material per fabric (wool matte, satin gloss, leather-look, rib, polyester).
 */
export const img = (src: string) =>
  new Promise<HTMLImageElement | null>((res) => {
    if (!src) return res(null);
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });

/** The drawing without its painted shading and outlines (and any parts named in `drop`), at texture size. */
export function clean(svg: string, o: { drop?: string[]; fn?: (r: Element) => void } = {}) {
  try {
    const d = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const r = d.documentElement;
    if (!r || r.nodeName !== 'svg' || d.getElementsByTagName('parsererror').length) return svg;
    r.querySelectorAll('[fill^="url(#"]').forEach((e) => {
      if (/(sh|sh2|sh3|sl|sa|le)$/.test(e.getAttribute('fill')!.slice(5, -1))) e.remove();
    });
    r.querySelectorAll('[stroke="rgba(0,0,0,.3)"],[stroke="rgba(0,0,0,.32)"]').forEach((e) => e.setAttribute('stroke', 'none'));
    (o.drop ?? []).forEach((sel) => r.querySelectorAll(sel).forEach((e) => e.remove()));
    o.fn?.(r);
    r.setAttribute('viewBox', '0 0 400 420');
    r.setAttribute('width', '1536');
    r.setAttribute('height', '1613');
    return new XMLSerializer().serializeToString(r);
  } catch {
    return svg;
  }
}

export function raster(svg: string, W: number, H: number) {
  return new Promise<HTMLCanvasElement>((res) => {
    const i = new Image();
    const done = (ok: boolean) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      if (ok)
        try {
          c.getContext('2d')!.drawImage(i, 0, 0, W, H);
        } catch {}
      res(c);
    };
    i.onload = () => done(true);
    i.onerror = () => done(false);
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

/** Grows the artwork outward under itself, a few pixels at a time, so 3D edges stay solid (no halos). */
function bleed(src: HTMLCanvasElement, r: number, fill: string) {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const x = c.getContext('2d')!;
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'destination-over';
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
  const st = 3;
  for (let it = 0; it < Math.ceil(r / st); it++) D.forEach(([dx, dy]) => x.drawImage(c, dx * st, dy * st));
  if (fill) {
    x.fillStyle = fill;
    x.fillRect(0, 0, c.width, c.height);
  }
  x.globalCompositeOperation = 'source-over';
  return c;
}
/** A canvas that can be read back (an upload from another site without CORS taints it). */
const safe = (c: HTMLCanvasElement) => {
  try {
    c.getContext('2d')!.getImageData(0, 0, 1, 1);
    return true;
  } catch {
    return false;
  }
};

let aniso = 4;
export const setAniso = (n: number) => void (aniso = n);
export function tex(c: HTMLCanvasElement, ch = 0) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.channel = ch;
  t.needsUpdate = true;
  return t;
}
/**
 * A drawing turned into a picture can't load linked images (their uploads, the crest): each https link is read and
 * put inline first (kept for the visit). One that can't be read is left out, never an error.
 */
const inlined = new Map<string, Promise<string>>();
const dataUrl = (src: string) => {
  let p = inlined.get(src);
  if (!p) {
    p = fetch(src, { mode: 'cors' })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => new Promise<string>((res) => {
        const f = new FileReader();
        f.onload = () => res(String(f.result));
        f.onerror = () => res('');
        f.readAsDataURL(b);
      }))
      .catch(() => '');
    inlined.set(src, p);
  }
  return p;
};
async function inline(svg: string) {
  const links = [...new Set([...svg.matchAll(/href="(https:[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')))];
  if (!links.length) return svg;
  const got = await Promise.all(links.map(dataUrl));
  return links.reduce((s, src, i) => s.split(`href="${src.replace(/&/g, '&amp;')}"`).join(`href="${got[i]}"`), svg);
}

export async function svgTex(svg: string, fill: string, o?: Parameters<typeof clean>[1]) {
  const c = await raster(clean(await inline(svg), o), 1536, 1613);
  if (safe(c)) return bleed(c, 33, fill);
  const f = document.createElement('canvas');
  f.width = f.height = 8;
  const x = f.getContext('2d')!;
  x.fillStyle = fill || '#777';
  x.fillRect(0, 0, 8, 8);
  return f;
}

let RIB: HTMLCanvasElement | null = null;
let NOISE: HTMLCanvasElement | null = null;
const rib = () => {
  if (RIB) return RIB;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 8;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 64, 0);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#000' : '#fff');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 8);
  return (RIB = c);
};
const noise = () => {
  if (NOISE) return NOISE;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 128 + (Math.random() - 0.5) * 120;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return (NOISE = c);
};
const repeat = (c: HTMLCanvasElement, ch: number, rx: number, ry: number) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.channel = ch;
  return t;
};

const SHEEN = () => new THREE.Color(0.18, 0.18, 0.18);
export type Fabric = 'wool' | 'satin' | 'leather' | 'rib' | 'poly';
export function fab(kind: Fabric, map: THREE.Texture | null, ch = 0, o: { rib?: number; color?: THREE.Color } = {}) {
  const P: THREE.MeshPhysicalMaterialParameters = { map, roughness: 0.82, metalness: 0, envMapIntensity: 0.9, side: THREE.FrontSide };
  if (kind === 'wool') Object.assign(P, { roughness: 0.97, envMapIntensity: 0.55, sheen: 0.3, sheenRoughness: 0.8, sheenColor: SHEEN(), bumpMap: repeat(noise(), ch, 26, 26), bumpScale: 0.5 });
  else if (kind === 'satin') Object.assign(P, { roughness: 0.32, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.95, sheen: 0.2, sheenRoughness: 0.3, sheenColor: new THREE.Color(0.25, 0.25, 0.25) });
  else if (kind === 'leather') Object.assign(P, { roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.34, envMapIntensity: 0.8 });
  else if (kind === 'rib') Object.assign(P, { roughness: 0.92, envMapIntensity: 0.55, sheen: 0.3, sheenRoughness: 0.8, sheenColor: SHEEN(), bumpMap: repeat(rib(), ch, o.rib || 90, 1), bumpScale: 1.3 });
  else Object.assign(P, { roughness: 0.6, sheen: 0.3, sheenRoughness: 0.55, sheenColor: SHEEN(), envMapIntensity: 0.68 });
  if (o.color) P.color = o.color;
  return new THREE.MeshPhysicalMaterial(P);
}
/** The front-art and back-art materials of one fabric (geometry groups 0 and 1). */
export const pair = (kind: Fabric, tF: THREE.Texture, tB: THREE.Texture, o?: { rib?: number }) => [fab(kind, tF, 0, o), fab(kind, tB, 1, o)];
export const lining = (hex: unknown) => new THREE.MeshStandardMaterial({ color: col(hex, 0.18), roughness: 0.9, side: THREE.BackSide });
export function ribMat(hex: unknown, o: { map?: THREE.Texture; rib?: number } = {}) {
  return new THREE.MeshPhysicalMaterial({ map: o.map ?? null, color: o.map ? 0xffffff : col(hex), roughness: 0.92, envMapIntensity: 0.55, sheen: 0.3, sheenRoughness: 0.8, sheenColor: SHEEN(), bumpMap: repeat(rib(), 0, o.rib || 70, 1), bumpScale: 1.2, side: THREE.DoubleSide });
}
/** The collar band: knit color with the jacket's stripes running along it. */
export function collarTex(base: string, n: number, c1: string, c2: string) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const x = c.getContext('2d')!;
  x.fillStyle = base;
  x.fillRect(0, 0, 1024, 128);
  const L: [number, number, string][] = n === 1 ? [[0.5, 0.2, c1]] : n === 2 ? [[0.42, 0.09, c1], [0.62, 0.09, c1]] : n === 3 ? [[0.34, 0.08, c1], [0.5, 0.08, c2], [0.66, 0.08, c1]] : [];
  L.forEach(([v, w, k]) => {
    x.fillStyle = k;
    x.fillRect(0, (1 - v - w / 2) * 128, 1024, w * 128);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function mesh(g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], cast = true) {
  const x = new THREE.Mesh(g, m);
  x.castShadow = cast;
  x.receiveShadow = true;
  return x;
}
/** Frees a model's GPU memory: geometry, materials and their textures. */
export function dispose(o: THREE.Object3D | null) {
  o?.traverse((n) => {
    const m = n as THREE.Mesh;
    m.geometry?.dispose();
    const L = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
    L.forEach((x) => {
      const s = x as THREE.MeshStandardMaterial;
      s.map?.dispose();
      s.bumpMap?.dispose();
      x.dispose();
    });
  });
}
