'use client';

import { useCallback, useRef, useState } from 'react';
import type { Wholesale } from '../wholesaleStore';
import SaveTo from './SaveTo';

/**
 * A heart (or Save) button's "Save to…" drop-down (the design's sfFav): `open` from the button's click opens it under
 * that button, or closes it when it's already open for this item. `node` is the drop-down to render.
 */
export function useSaveTo(ws: Wholesale, item: { id: string; name: string }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const closeOpen = useRef<() => void>(() => {});
  const bindClose = useCallback((fn: () => void) => void (closeOpen.current = fn), []);
  const closed = useCallback(() => setAnchor(null), []);
  const open = (e: { currentTarget: HTMLElement }) => (anchor ? closeOpen.current() : setAnchor(e.currentTarget));
  return {
    open,
    isOpen: Boolean(anchor),
    node: anchor ? <SaveTo id={item.id} name={item.name} ws={ws} anchor={anchor} onClosed={closed} bindClose={bindClose} /> : null,
  };
}
