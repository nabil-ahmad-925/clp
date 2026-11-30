'use client';

import { firstLoc, type WsItem } from '@/content/wholesale';
import WsMock from '../WsMock';

/** An item's picture in the drawer when no mockup was uploaded for it: its photo or drawing, in the color asked for. */
export default function ItemThumb({ item, color }: { item: WsItem; color: string }) {
  return <WsMock item={item} loc={firstLoc(item)} color={color || item.colors[0] || '#111111'} show={false} label={item.name} />;
}
