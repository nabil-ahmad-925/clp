/**
 * A measurement template as the API sends it (clp-api shared/measure-templates.mjs): its fields with their guides and
 * ranges, the adjustments a standard size allows, and its checks. No imports: the admin copies it
 * (Compete-Like-Pros-Admin scripts/sync-widgets.mjs).
 */
export type MField = { k: string; n: string; u: 'in' | 'lb'; ftin: boolean; on: boolean; req: boolean; how: string; who: 'self' | 'helper'; kind: 'body' | 'garment'; ex: number; why: string; mist: string; fig: string; rng: { y: [number, number]; a: [number, number] } };
export type MAdj = { k: string; n: string; min: number; max: number };
export type MTemplate = { n: string; fit: boolean; tol: number; fields: MField[]; adj: MAdj[]; rules: { k: string; t: string; on: boolean }[] };
/** `mtm`: each person's measurements. `adj`: a standard size with sleeve and length changes. */
export type MMode = 'mtm' | 'adj';
/** `win`: the collection window, business days people have to measure before production. */
export type Measure = { mode: MMode; tpl: string; win?: number; template: MTemplate };
