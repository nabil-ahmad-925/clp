import type * as THREE from 'three';
import type { Font, Graphic } from '../../studio/engine/types';
import type { BUpload, Sel } from '../types';

/**
 * A 3D model (the design's VIEW3D.models[type]): its label, home and named camera views, how far the camera may tilt,
 * how to frame it, and `make`, which builds it from the builder's choices (a Promise: textures load first).
 */
export type View = { az: number; el?: number; dist?: number };
export type Frame = { t: [number, number, number]; size: [number, number]; floor: number; blob: [number, number]; blobZ?: number; shadow?: number; pan?: number; dist?: number };
/** What a model draws with besides the choices: their uploads, the fonts, and for the tent the partner's logo and name. */
export type Ctx3D = { ups: BUpload[]; fonts: Font[]; graphics: Graphic[]; logo?: string; partner?: string; clpLogo?: { light: string; dark: string } };
export type Model3D = {
  label: string;
  home: { az: number; el: number };
  views: Record<'front' | 'back' | 'left' | 'right', View>;
  limits?: { minEl?: number; maxEl?: number };
  frame: (s: Sel) => Frame;
  make: (s: Sel, ctx: Ctx3D) => Promise<THREE.Group>;
};
export const VIEWS: Model3D['views'] = { front: { az: 0 }, back: { az: Math.PI }, left: { az: Math.PI / 2 }, right: { az: -Math.PI / 2 } };
