import { LOCN, type WsAsset, type WsItem } from '@/content/wholesale';
import { LOGO_COLORS, usedLocs, type WsDesign } from '../wsDesign';

/**
 * A request's print spots for CLP's desk and the maker (clp-api shared/placements.mjs): each spot used, its logo and
 * that logo's uploaded file, the size and one-color print picked under Add Your Logo, any text or names and numbers,
 * and the spot's own mockup. Pure.
 */
export type Placement = { spot: string; name: string; art: string; logo: string; size: 'Small' | 'Medium' | 'Large' | ''; color: 'White' | 'Black' | 'Gold' | ''; text: string; names: boolean; mockup: string };

const SIZE_OF: Record<number, Placement['size']> = { 62: 'Small', 80: 'Medium', 100: 'Large' };

export function placementsOf(
  item: WsItem,
  design: WsDesign,
  asset: (id: string) => WsAsset | undefined,
  /** An uploaded logo's address by asset id (none: not an upload, e.g. a brand kit badge). */
  logoUrl: (id: string) => string,
  /** Each spot's mockup address (by spot). */
  mockups: Record<string, string>,
): Placement[] {
  return usedLocs(item, design).map((spot) => {
    const id = design.art[spot] ?? '';
    const t = design.tf[spot];
    // A size only when it's one of the page's and the logo wasn't moved or turned in the studio (untouched: Large).
    const size: Placement['size'] = !id ? '' : !t ? 'Large' : t.dx || t.dy || t.r ? '' : (SIZE_OF[t.s] ?? '');
    const color = (LOGO_COLORS.find(([c]) => c === design.lcol?.[spot])?.[1] ?? '') as Placement['color'];
    return {
      spot,
      name: LOCN[spot] ?? spot,
      art: id ? (asset(id)?.name ?? '') : '',
      logo: id ? logoUrl(id) : '',
      size,
      color: id ? color : '',
      text: (design.txts[spot] ?? '').slice(0, 60),
      names: Boolean(design.ros[spot]),
      mockup: mockups[spot] ?? '',
    };
  });
}
