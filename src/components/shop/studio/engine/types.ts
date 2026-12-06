/**
 * The design studio's data (the design's D2): the library from the API (clp-api shared/studio-library.mjs), each view
 * (a print spot or a full-wrap panel, at its real size), the layers on it, the look and the names & numbers roster.
 */
/** `src`/`url`: CLP's own font (Design library), from Google Fonts by name or a font file; the design's are Google Fonts. */
export type Font = { id: string; css: string; weight: string; style: string; group: string; width: number; src?: 'google' | 'url' | 'upload'; url?: string };
export type TextProps = { stroke?: string | null; ow?: number; ol2?: string | null; ow2?: number; arc?: number; sy?: number; ls?: number; sh?: string | null; tail?: boolean; stack?: boolean; sx?: number };
export type TextStyle = { id: string; n: string; t: string; w: number; p: TextProps & { font: string } };
export type Graphic = { id: string; n: string; c: string; vb: string; s: string; tags: string };
export type Method = { name: string; effect: string; about: string; estimate: number; tips: string[]; rules: { full: boolean; maxColors: number; minText: string; dpi: number; [k: string]: unknown } };
/** `src`: the artwork CLP uploaded (Artwork & licenses), else drawn as a badge or word; `needsApproval`: its owner approves each design. */
export type Licensed = { id: string; n: string; owner: string; kind: string; roy: string; approve: string; recolor: string; t: 'badge' | 'word'; w: string; bg?: string; src?: string; needsApproval?: boolean; types: string[]; rules?: { types?: string[]; meths?: string[]; min?: number; max?: number; places?: string[] } };
export type Library = {
  fonts: Font[];
  textBase: TextProps;
  textStyles: TextStyle[];
  graphics: Graphic[];
  graphicCategories: string[];
  methods: Record<string, Method>;
  materials: Record<string, { name: string; look: string; about: string }>;
  /** CLP's own templates name their pattern (`base`), default colorway and zone names. */
  templates: { id: string; n: string; base?: string; way?: number; zones?: string[] }[];
  scales: [string, string][];
  colorways: { name: string; zones: Record<Zone, string> }[];
  palette: string[];
  ai: { keywords: [string, string, string][]; styles: Record<string, string[]>; colorNames: Record<string, string> };
  licensed: Licensed[];
  layouts: { id: string; name: string }[];
  /** What CLP turned off in the Design library: pickers hide it, designs already using it keep it. */
  off?: { font: string[]; sty: string[]; gfx: string[]; tpl: string[] };
};
export type View = { id: string; name: string; w: number; h: number; where?: string; spot: string; wrap?: boolean; bleed?: number; safe?: number };
export type Areas = { type: string; /** none: not decorated (no views). */ mode: 'spots' | 'wrap' | 'none'; dpi: number; bleed?: number; safe?: number; note: string; views: View[] };
export type StudioData = {
  item: { id: string; name: string; shape: string; colors: string[]; sizes: string[]; min: number };
  areas: Areas;
  look: { mats: string[]; meths: string[]; mat: string; meth: string };
  library: Library;
  /** Artwork fees from Programs & pricing › Decoration & fees, once CLP saved them (else the studio's defaults). */
  fees?: import('./price').Fees;
  /** How it's designed: the studio, its product builder, or quote only (its builder is still a draft). */
  mode?: 'studio' | 'builder' | 'quote';
  builder?: import('../../builder/types').BuilderDef;
  /** Made to measure (CLP's Measurement templates): each person's measurements, or a size with adjustments. */
  measure?: import('../../../measure/types').Measure;
  /** Build to Your Specs (CLP's spec options for an item made from scratch): its options, uploads and sample. */
  specs?: { options: { id: string; n: string; vals: { v: string; n: string; p: number }[] }[]; uploads: Record<'techpack' | 'sketch' | 'photo', 'off' | 'allowed' | 'required'>; sample: { on: boolean; price: number; days: number } };
};

export type Zone = 'Primary' | 'Secondary' | 'Accent' | 'Trim';
/** One layer: its kind, where it sits (its centre as a share of the print area), its width (share), turn and look. */
export type El = {
  id: string;
  k: 'text' | 'gfx' | 'art' | 'img' | 'tpl';
  x: number;
  y: number;
  w: number;
  rot: number;
  flip?: boolean;
  op?: number;
  hid?: boolean;
  lock?: boolean;
  fill?: string | null;
  // text
  text?: string;
  font?: string;
  // gfx
  g?: string;
  fill2?: string;
  two?: boolean;
  // art (a brand-kit asset or licensed art)
  a?: string;
  lib?: string;
  // img (an upload)
  src?: string;
  ar?: number;
  px?: number;
  file?: string;
  // tpl (a template zone): its pattern, and CLP's template it was picked as
  t?: string;
  tid?: string;
  p?: number;
  z?: Zone;
  pn?: string;
  vh?: number;
} & TextProps;

export type RosterRow = { sz: string; nm: string; no: string; ini: string; q: number };
export type RosterCfg = { name: boolean; num: boolean; init: boolean; nameAt: 'above' | 'below'; numBack: boolean; numFront: boolean; numSleeve: boolean; initAt: 'cuff' | 'hem'; font: string; fill: string; stroke: string; arch: boolean; maxName: number; lo: number; hi: number; meth: string };
export type Roster = { cfg: RosterCfg; rows: RosterRow[]; dupOK: boolean; checked: boolean; locked: boolean; trimmed: number; log: { at: string; note: string }[] };
export type Look = { mat: string; meth: string };
