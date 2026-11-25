/**
 * The names of Wholesale colors. The catalog keeps codes (#RRGGBB): the board's own shades and the admin's usual ones by
 * name, else the CSS color a code is, else the nearest usual one (as the admin's lib/productOptions.ts names them), so
 * a buyer never reads a code.
 */
export const WS_COLORS: [string, string][] = [
  ['#7A1F2B', 'Maroon'],
  ['#111111', 'Black'],
  ['#F4F4F2', 'White'],
  ['#DCBD7D', 'Gold'],
  ['#8C8C8C', 'Grey'],
  ['#1B3A6B', 'Navy'],
];

/** The ones the admin's product editor offers to click. */
const USUAL: [string, string][] = [
  ['#111111', 'Black'],
  ['#FFFFFF', 'White'],
  ['#8A8D91', 'Gray'],
  ['#C0C0C0', 'Silver'],
  ['#1F2A44', 'Navy'],
  ['#2952A3', 'Royal Blue'],
  ['#6FA8DC', 'Sky Blue'],
  ['#B3261E', 'Red'],
  ['#7A1F2B', 'Maroon'],
  ['#E0701F', 'Orange'],
  ['#C9A44C', 'Gold'],
  ['#F2C94C', 'Yellow'],
  ['#1E5B33', 'Forest Green'],
  ['#2E8B57', 'Green'],
  ['#127C7C', 'Teal'],
  ['#5B2A86', 'Purple'],
  ['#E86AA6', 'Pink'],
  ['#6B4423', 'Brown'],
];

/** The CSS colors likely on products, added in the editor by name. */
const CSS: [string, string][] = [
  ['#DC143C', 'Crimson'],
  ['#800000', 'Maroon'],
  ['#8B0000', 'Dark Red'],
  ['#FF0000', 'Red'],
  ['#B22222', 'Fire Brick'],
  ['#FF7F50', 'Coral'],
  ['#FA8072', 'Salmon'],
  ['#FF6347', 'Tomato'],
  ['#FF8C00', 'Dark Orange'],
  ['#FFA500', 'Orange'],
  ['#FFD700', 'Gold'],
  ['#FFFF00', 'Yellow'],
  ['#F0E68C', 'Khaki'],
  ['#D2B48C', 'Tan'],
  ['#F5F5DC', 'Beige'],
  ['#FFFFF0', 'Ivory'],
  ['#FAF0E6', 'Linen'],
  ['#F5DEB3', 'Wheat'],
  ['#8B4513', 'Saddle Brown'],
  ['#A52A2A', 'Brown'],
  ['#D2691E', 'Chocolate'],
  ['#808000', 'Olive'],
  ['#006400', 'Dark Green'],
  ['#008000', 'Green'],
  ['#228B22', 'Forest Green'],
  ['#32CD32', 'Lime Green'],
  ['#00FF00', 'Lime'],
  ['#98FB98', 'Pale Green'],
  ['#40E0D0', 'Turquoise'],
  ['#00FFFF', 'Aqua'],
  ['#008080', 'Teal'],
  ['#ADD8E6', 'Light Blue'],
  ['#87CEEB', 'Sky Blue'],
  ['#4682B4', 'Steel Blue'],
  ['#1E90FF', 'Dodger Blue'],
  ['#4169E1', 'Royal Blue'],
  ['#0000FF', 'Blue'],
  ['#00008B', 'Dark Blue'],
  ['#000080', 'Navy'],
  ['#191970', 'Midnight Blue'],
  ['#4B0082', 'Indigo'],
  ['#800080', 'Purple'],
  ['#E6E6FA', 'Lavender'],
  ['#EE82EE', 'Violet'],
  ['#FF00FF', 'Fuchsia'],
  ['#FF69B4', 'Hot Pink'],
  ['#FFC0CB', 'Pink'],
  ['#696969', 'Dim Gray'],
  ['#808080', 'Gray'],
  ['#A9A9A9', 'Dark Gray'],
  ['#D3D3D3', 'Light Gray'],
  ['#2F4F4F', 'Dark Slate Gray'],
  ['#708090', 'Slate Gray'],
  ['#000000', 'Black'],
];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const far = (a: string, b: string) => {
  const other = rgb(b);
  return rgb(a).reduce((sum, n, i) => sum + (n - other[i]) ** 2, 0);
};

/** A color's name. What isn't a code stays as it is. */
export function colorName(hex: string) {
  const code = hex.toUpperCase();
  if (!/^#[0-9A-F]{6}$/.test(code)) return hex;
  const known = [...WS_COLORS, ...USUAL, ...CSS].find(([c]) => c === code);
  return known ? known[1] : USUAL.reduce((best, c) => (far(c[0], code) < far(best[0], code) ? c : best))[1];
}
