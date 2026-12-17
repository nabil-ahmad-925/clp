/**
 * A photographer's watermark on a photo's previews (the design's "tiled, varied watermark"), drawn in the browser as
 * the photo is prepared (photoProcessing). Shared by the site and the admin (copied there by scripts/sync-widgets.mjs).
 * The original is never marked: buyers and free downloads get it clean.
 */
export type Watermark = {
  /** The words, e.g. ["CLP", "NORTHSIDE LENS"]: rows alternate between them. */
  lines: string[];
  /** How strong, 20 to 60 (%). */
  strength: number;
  /** Degrees, -45 to 0. */
  angle: number;
  /** The previews' long side in pixels (the web size); the thumbnail is drawn from it, so it's marked too. */
  side: number;
};

/** Tiles the marks across the whole picture at the angle, every other row shifted, light text with a dark edge. */
export function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number, wm: Watermark) {
  const lines = wm.lines.filter(Boolean);
  if (!lines.length) return;
  const size = Math.max(14, Math.round(Math.max(w, h) / 34));
  const alpha = Math.min(0.6, Math.max(0.2, wm.strength / 100));
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((wm.angle * Math.PI) / 180);
  ctx.font = `900 ${size}px Montserrat, Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(1, size / 18);
  ctx.lineJoin = 'round';
  const reach = Math.hypot(w, h);
  const stepY = size * 3.2;
  for (let row = 0, y = -reach / 2; y < reach / 2; row++, y += stepY) {
    const text = `${lines[row % lines.length]}  ·  `;
    const width = ctx.measureText(text).width;
    for (let x = -reach / 2 - (row % 2 ? width / 2 : 0); x < reach / 2; x += width) {
      ctx.strokeStyle = `rgba(0,0,0,${alpha * 0.35})`;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillText(text, x, y);
    }
  }
  ctx.restore();
}
