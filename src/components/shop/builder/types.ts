/**
 * A product builder as the shop gets it (clp-api shared/builders-store.mjs, with GET /wholesale-studio/<itemId>): its
 * steps (only the ones shown to buyers), each step's options and their values with price changes, and its rules.
 */
export type Val = { v: string; n: string; d?: string; p: number };
export type OptType = 'cards' | 'swatch' | 'text' | 'font' | 'upload' | 'patch' | 'qty' | 'zones' | 'logo' | 'roster';
export type Opt = { id: string; n: string; t: OptType; ui?: string; layer?: string; def: string; max?: number; vals: Val[] };
export type Step = { id: string; n: string; show: boolean; d: string; opts: Opt[] };
export type Rule = { id: string; k: string; on: number; t: string; n?: number; opt?: string; val?: string; when?: string; in?: string[] };
/** `sizes`: the item's sizes, for a builder without a sizes step (the kit's roster picks from them). */
/** `model3d`: the 3D model CLP picked for it (none: null; not sent yet: its own model's). */
export type BuilderDef = { id: string; name: string; status: 'live' | 'draft'; model: string | null; model3d?: string | null; parts: { n: string; layer: string }[]; steps: Step[]; rules: Rule[]; sizes?: string[] };

/** A patch on one of the jacket's spots: where its art comes from, its style and colors. */
export type Patch = { src: 'lib' | 'up' | 'none'; cat: 'L' | 'N' | 'Y' | 'I'; val: string; kind: 'chen' | 'emb'; felt: string; bord: string; up?: string };
/** An upload used in the builder (patch art, lining photos): its link and file name. */
export type BUpload = { id: string; file: string; src: string };
/** Every choice: option id → value, plus the jacket's patches, lining photos, sizes or name list, and a sample. */
/** Made to measure: the partner's team (its people stay there: content/wsMeasure.ts), how many are done, its sizes. */
export type MtSnap = { id: string; total: number; done: number; locked: boolean; mode: 'mtm' | 'adj'; sizes: Record<string, number> };
export type Sel = Record<string, unknown> & { patches?: Record<string, Patch>; linPh?: string[]; sizes?: Record<string, number>; roster?: string; rmode?: 'sizes' | 'roster' | 'mtm'; mt?: MtSnap; sample?: boolean };
