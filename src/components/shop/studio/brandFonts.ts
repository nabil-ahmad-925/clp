/**
 * A brand kit's fonts by the design library's names. Kits saved before the library used the old studio's names
 * (content/data/bulkCatalog.json fonts); each becomes the library font the old studio drew it with. Pure.
 */
export const OLD_BRAND_FONTS: Record<string, string> = { mont: 'Montserrat', block: 'Bebas Neue', college: 'Graduate', condensed: 'Oswald', serif: 'Playfair Display', script: 'Yellowtail', brush: 'Permanent Marker' };
export const brandFonts = (fonts: string[]) => [...new Set(fonts.map((f) => OLD_BRAND_FONTS[f] ?? f))];
/** The other way, for the old shop studio (ShopStudio.tsx), which still knows only its own names. */
const BACK = Object.fromEntries(Object.entries(OLD_BRAND_FONTS).map(([k, v]) => [v, k]));
export const oldBrandFonts = (fonts: string[]) => [...new Set(fonts.map((f) => BACK[f] ?? f))];
