import * as THREE from 'three';
import { hx, lum } from '../../jacket/palette';
import { kShield } from '../../kit/parts';
import type { Sel } from '../../types';
import { img, raster } from '../tex';
import type { Ctx3D } from '../types';

/**
 * The tent's print (the design's v3TentNorm, v3TentArt, v3Draw, v3TentCanvas, v3Word): its choices with defaults, and
 * the logo it prints: the partner's (their brand logo, or a crest with their initials until they have one), CLP's
 * (gold on a dark canopy, black on a light one), their upload (a YOUR LOGO box until it's in), or none.
 */
export type Tent = { frame: string; can: string; val: string; logo: string; up: string; back: boolean; sides: string };
export type Art = { img: CanvasImageSource; w: number; h: number; crest?: boolean } | null;

export function tentOf(s: Sel, ctx: Ctx3D): Tent {
  const upId = Array.isArray(s.logoUp) ? s.logoUp[0] : '';
  return {
    frame: String(s.frame || 'silver'),
    can: hx(s.canCol, '#151515'),
    val: hx(s.valCol, hx(s.canCol, '#C9A24B')),
    logo: String(s.logo || 'partner'),
    up: ctx.ups.find((u) => u.id === upId)?.src ?? '',
    back: s.backWall !== '0',
    sides: String(s.sideWalls || '0'),
  };
}
export const ink = (c: string) => (lum(c) < 0.55 ? '#FFFFFF' : '#111111');

async function tinted(src: string, dark: boolean): Promise<Art> {
  const i = await img(src);
  if (!i) return null;
  if (dark) return { img: i, w: i.width, h: i.height };
  const c = document.createElement('canvas');
  c.width = i.width;
  c.height = i.height;
  const x = c.getContext('2d')!;
  x.drawImage(i, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#111111';
  x.fillRect(0, 0, c.width, c.height);
  return { img: c, w: c.width, h: c.height };
}

export async function tentArt(t: Tent, ctx: Ctx3D): Promise<Art> {
  const dark = lum(t.can) < 0.55;
  if (t.logo === 'none') return null;
  if (t.logo === 'clp') return ctx.clpLogo ? tinted(dark ? ctx.clpLogo.dark : ctx.clpLogo.light, dark) : null;
  if (t.logo === 'up' || (t.logo === 'partner' && ctx.logo)) {
    const src = t.logo === 'up' ? t.up : ctx.logo!;
    const i = src ? await img(src) : null;
    if (i) return { img: i, w: i.width || 1, h: i.height || 1 };
    if (t.logo === 'up') {
      const c = document.createElement('canvas');
      c.width = 600;
      c.height = 300;
      const x = c.getContext('2d')!;
      x.strokeStyle = x.fillStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.55)';
      x.lineWidth = 8;
      x.setLineDash([22, 14]);
      x.strokeRect(10, 10, 580, 280);
      x.font = '800 64px Montserrat, Arial, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('YOUR LOGO', 300, 150);
      return { img: c, w: 600, h: 300 };
    }
  }
  // The partner's crest: their initials on a shield.
  const init = String(ctx.partner || 'Your team').split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 3) || 'FC';
  const c = await raster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 106" width="400" height="424">${kShield(50, 53, 100, '#7A1F2B', '#FFFFFF', init)}</svg>`, 400, 424);
  return { img: c, w: 400, h: 424, crest: true };
}

export function draw(x: CanvasRenderingContext2D, A: Art, cx: number, cy: number, maxW: number, maxH: number) {
  if (!A) return;
  const k = Math.min(maxW / A.w, maxH / A.h);
  try {
    x.drawImage(A.img, cx - (A.w * k) / 2, cy - (A.h * k) / 2, A.w * k, A.h * k);
  } catch {}
}
export function canvasTex(W: number, H: number, bg: string, fn: (x: CanvasRenderingContext2D, c: HTMLCanvasElement) => void) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  fn(x, c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function word(x: CanvasRenderingContext2D, txt: string, cx: number, cy: number, size: number, color: string) {
  x.fillStyle = color;
  x.font = `800 ${size}px Montserrat, Arial, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(String(txt).toUpperCase().split('').join(String.fromCharCode(8202)), cx, cy);
}
