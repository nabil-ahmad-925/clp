import type { BuilderDef } from '../types';

/**
 * The 3D models a builder can show (the design's V3_MODELS), without loading the 3D code: CLP picks one per builder
 * (product_builders.model_3d); a builder sent before that setting existed shows its own model's.
 */
export const MODEL3D_NAMES: [string, string][] = [
  ['none', 'None'],
  ['jacket', 'Varsity Jacket'],
  ['kit', 'Soccer Kit'],
  ['tent', 'Event Tent'],
];
export function model3dOf(T: Pick<BuilderDef, 'model' | 'model3d'>): string | null {
  const m = T.model3d === undefined ? T.model : T.model3d;
  return m && MODEL3D_NAMES.some(([k]) => k === m && k !== 'none') ? m : null;
}
