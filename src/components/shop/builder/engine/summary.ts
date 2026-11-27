import { VJ_SPOTS, colorName } from '../jacket/palette';
import type { BuilderDef, Sel } from '../types';
import { ONE_SIZE, sizesOf, valOf } from './sel';
import { qtyOf, sizeCounts } from './sizes';

/**
 * Each step's one line (the design's bdSum): under the step in the left rail and on the review. Pure.
 */
export function stepSummary(T: BuilderDef, s: Sel, id: string, unit = 'jacket'): string {
  const n = (o: string, v: unknown) => valOf(T, o, v)?.n ?? String(v ?? '');
  switch (id) {
    case 'style':
      return n('style', s.style);
    case 'body':
      return `${n('bodyMat', s.bodyMat)} · ${colorName(s.bodyCol)}`;
    case 'sleeves':
      return `${n('slvMat', s.slvMat)} · ${colorName(s.slvCol)}`;
    case 'trim':
      return Number(s.stripes) ? `${n('stripes', s.stripes)} · ${colorName(s.stripe1)} on ${colorName(s.collarCol)}` : `No stripes · ${colorName(s.collarCol)}`;
    case 'snaps': {
      const ph = (s.linPh ?? []).length;
      return `${s.style === 'bomber' ? 'Zip front' : `${n('snapCol', s.snapCol)} snaps`} · ${colorName(s.linCol)} lining${ph ? ` · ${ph} photo${ph > 1 ? 's' : ''}` : ''}`;
    }
    case 'patches': {
      const k = VJ_SPOTS.filter((x) => s.patches?.[x.k] && s.patches[x.k].src !== 'none');
      return k.length ? `${k.length} patch${k.length > 1 ? 'es' : ''} · ${k.map((x) => x.sh.toLowerCase()).join(', ')}` : 'No patches yet';
    }
    case 'letter': {
      const t = String(s.backText ?? '').trim();
      const f = String(s.frontName ?? '').trim();
      return `${t ? `“${t.toUpperCase()}” in ${String(s.font)}` : 'No back arch'}${f ? ` · “${f}” on front` : ''}`;
    }
    case 'sizes': {
      // Made to measure (the design's bdSum): the team and how many are measured.
      if (s.rmode === 'mtm') return s.mt?.total ? `${s.mt.total} ${unit}${s.mt.total > 1 ? 's' : ''} · ${s.mt.done} of ${s.mt.total} measured` : 'Add people';
      const q = qtyOf(s, sizesOf(T));
      if (!q) return 'Not set yet';
      const c = sizeCounts(s, sizesOf(T));
      const by = Object.keys(c).filter((z) => z !== ONE_SIZE);
      return `${q} ${unit}${q > 1 ? 's' : ''}${by.length ? ` · ${by.map((z) => `${z} ${c[z]}`).join(', ')}` : ''}`;
    }
    default: {
      // Any other step (a builder without its own wording): its choices by name.
      const st = T.steps.find((x) => x.id === id);
      return (st?.opts ?? [])
        .filter((o) => o.t === 'cards' || o.t === 'swatch' || o.t === 'text')
        .map((o) => (o.t === 'text' ? String(s[o.id] ?? '').trim() : o.t === 'swatch' ? colorName(s[o.id]) : n(o.id, s[o.id])))
        .filter(Boolean)
        .join(' · ');
    }
  }
}
