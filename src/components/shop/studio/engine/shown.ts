import type { Library } from './types';

/**
 * What the design tool offers (the design's dlSync, dlFontOn): the library without what CLP turned off in the Design
 * library. Drawing still uses the whole library, so designs that already use an item keep it. Pure.
 */
export function shown(lib: Library) {
  const off = lib.off ?? { font: [], sty: [], gfx: [], tpl: [] };
  const not = (L: string[]) => (x: { id: string }) => !L.includes(x.id);
  return {
    fonts: lib.fonts.filter(not(off.font)),
    textStyles: lib.textStyles.filter(not(off.sty)),
    graphics: lib.graphics.filter(not(off.gfx)),
    templates: lib.templates.filter(not(off.tpl)),
    /** The fonts to pick from, keeping the one in use even when it's off (so the list never shows a blank). */
    fontsWith: (cur?: string) => lib.fonts.filter((f) => f.id === cur || !off.font.includes(f.id)),
  };
}
