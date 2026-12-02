import type { BrandKit } from '@/content/partnerSession';

/**
 * The admin's Design library › Preview in Design Tool opens /design-preview/ in a frame and tells it, by message, which
 * partner to preview as (their brand kit, which isn't public). Messages are { type: 'clp-preview', step }: the frame
 * says 'ready' when it can take a kit and 'close' when the studio closes; the admin answers 'kit' { name, kit }.
 * Whatever arrives is checked here: only colors, https logos and short names get through. Pure.
 */
export const PREVIEW = 'clp-preview';
export type PreviewAs = { name: string; kit: BrandKit };

const HEX = /^#[0-9a-f]{6}$/i;
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const texts = (v: unknown, max: number, n: number) => (Array.isArray(v) ? v.map((x) => text(x, max)).filter(Boolean).slice(0, n) : []);

export function previewAsOf(data: unknown): PreviewAs | null {
  const d = data as { type?: unknown; step?: unknown; name?: unknown; kit?: Partial<Record<keyof BrandKit, unknown>> } | null;
  if (!d || d.type !== PREVIEW || d.step !== 'kit') return null;
  const k = d.kit ?? {};
  const logos = (Array.isArray(k.logos) ? k.logos : [])
    .map((l) => ({ label: text((l as { label?: unknown })?.label, 60), src: text((l as { src?: unknown })?.src, 600) }))
    .filter((l) => /^https:\/\/[^\s"'<>]+$/.test(l.src))
    .slice(0, 12);
  return {
    name: text(d.name, 80) || 'A partner',
    kit: {
      colors: texts(k.colors, 7, 12).filter((c) => HEX.test(c)),
      logos,
      locked: k.locked === true,
      manager: text(k.manager, 80),
      fonts: texts(k.fonts, 40, 6),
      patterns: texts(k.patterns, 40, 12),
      places: texts(k.places, 40, 12),
      phrases: texts(k.phrases, 80, 12),
    },
  };
}

/** Tells the admin around the frame something (nothing when the page isn't in a frame). */
export function tellAdmin(step: 'ready' | 'close') {
  if (typeof window === 'undefined' || window.parent === window) return;
  window.parent.postMessage({ type: PREVIEW, step }, '*');
}
