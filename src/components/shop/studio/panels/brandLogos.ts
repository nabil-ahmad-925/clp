import type { WsAsset } from '@/content/wholesale';

/**
 * The logos under "Your brand kit": the partner's own kit logos (their uploaded links, added as picture layers) and
 * their own uploads; the design's sample logos only when there's no kit with logos (a guest, or a partner without one),
 * so they can still try the studio. Pure.
 */
const KIT = 'kit-';
export const isKitLogo = (a: WsAsset) => a.id.startsWith(KIT);

export function brandLogos(kitLogos: { label: string; src: string }[], assets: WsAsset[]): WsAsset[] {
  const usable = assets.filter((a) => a.kind !== 'img' || a.status !== 'review');
  const kit = kitLogos.filter((l) => /^https:\/\//.test(l.src)).map((l, i): WsAsset => ({ id: `${KIT}${i}`, name: l.label || 'Brand logo', kind: 'img', src: l.src, status: 'ok' }));
  if (!kit.length) return usable;
  return [...kit, ...usable.filter((a) => a.kind === 'img' && !a.id.startsWith(KIT) && a.src)];
}
