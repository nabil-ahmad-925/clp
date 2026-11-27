import type { Model3D } from '../types';
import { jacket3d } from './jacket3d';
import { kit3d } from './kit3d';
import { tent3d } from './tent3d';

/** The 3D models by name (the design's VIEW3D.models and V3_MODELS): a builder's 3D model picks one, or none. */
export const MODELS3D: Record<string, Model3D> = { jacket: jacket3d, kit: kit3d, tent: tent3d };
