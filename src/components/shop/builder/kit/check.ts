import { checkRoster, newRoster, type RosterCheck } from '../../studio/engine/roster';
import type { Font } from '../../studio/engine/types';
import { ruleOf, sizesOf, valOf } from '../engine/sel';
import type { BuilderDef, BUpload, Sel } from '../types';
import { kCN, kDist } from './colors';
import { kitOn, sponsorOn } from './defaults';
import { colsOf, gkColsOf, rosterOf } from './kitSvg';

/**
 * The soccer kit's checks and words (the design's kitRosCheck, kitGkClose, kitSum, kitLines): the roster checked the
 * way the studio checks one (sizes offered, names that print and fit the back, numbers 0 to 99, duplicates) plus
 * youth sizes for a youth fit; keeper colors too close to the outfield kit; each step's line. Pure.
 */
export function kitRosCheck(T: BuilderDef, s: Sel, fonts: Font[]): RosterCheck {
  const R = rosterOf(s);
  const r = newRoster();
  r.cfg = { ...r.cfg, name: s.nnName === '1', num: true, font: String(s.font || 'Saira Condensed'), maxName: 12, lo: 0, hi: 99 };
  r.rows = R.map((x) => ({ sz: String(x.sz ?? ''), nm: String(x.nm ?? ''), no: String(x.no ?? ''), ini: '', q: 1 }));
  const C = checkRoster(r, sizesOf(T), [{ id: 'back', name: 'Back', w: 14, h: 20, wrap: true, spot: 'back' }], fonts);
  if (ruleOf(T, 'youth') && s.fit === 'youth')
    R.forEach((x, i) => {
      if (x.sz && !/^Y/.test(String(x.sz))) C.iss[i].push({ lv: 'r', f: 'sz', m: 'Youth fit takes youth sizes (YXS to YXL)' });
    });
  const flat = C.iss.flat();
  C.err = flat.filter((e) => e.lv === 'r').length;
  C.warn = flat.filter((e) => e.lv === 'w').length;
  return C;
}

/** Keeper colors a referee could mix up with the outfield kit. */
export function kitGkClose(T: BuilderDef, s: Sel) {
  if (s.gk !== '1' || !kitOn(T, 'gk') || !ruleOf(T, 'gk')) return false;
  const g = gkColsOf(s);
  const c = colsOf(s);
  return kDist(g.Primary, c.Primary) < 200 || kDist(g.Primary, c.Secondary) < 120;
}

export function kitSum(T: BuilderDef, s: Sel, id: string, ups: BUpload[], err = 0): string {
  const n = (o: string) => valOf(T, o, s[o])?.n ?? String(s[o] ?? '');
  const lo = (v: unknown) => kCN(v).toLowerCase();
  switch (id) {
    case 'style':
      return `${n('cut')} · ${n('slv')} · ${n('fit')}`;
    case 'jersey': {
      if (s.jmode !== 'up') return `${n('tpl')} · ${lo(colsOf(s).Primary)} and ${lo(colsOf(s).Secondary)}`;
      const u = ups.find((x) => x.id === s.jartUp);
      return u ? `Your design · ${u.file}` : 'Upload your design';
    }
    case 'shorts':
      return (s.shorts === 'match' ? 'Match jersey' : s.shorts === 'solid' ? `Solid ${lo(s.shortsCol)}` : `${kCN(s.shortsCol)}, ${lo(s.stripeCol)} stripe`) + (s.pocket === '1' ? ' · zip pocket' : '');
    case 'socks':
      return (s.socks === 'match' ? 'Match jersey' : s.socks === 'solid' ? `Solid ${lo(s.socksCol)}` : `${kCN(s.socksCol)}, ${lo(s.hoopCol)} hoops`) + (s.grip === '1' ? ' · grip sole' : '');
    case 'crest': {
      const c = s.crest === 'none' ? 'No crest' : s.crest === 'up' ? 'Your crest' : 'Approved logo';
      const sp = [sponsorOn(s, 'spF') && 'front sponsor', sponsorOn(s, 'spS') && 'sleeve sponsor'].filter(Boolean);
      return c + (sp.length ? ` · ${sp.join(', ')}` : '');
    }
    case 'names': {
      const R = rosterOf(s);
      if (!R.length) return 'Add your roster';
      const g = s.gk === '1' ? R.filter((x) => x.gk).length : 0;
      return `${R.length} player${R.length > 1 ? 's' : ''}${err ? ` · ${err} to fix` : ''}${g ? ` · ${g} GK` : ''}`;
    }
    default:
      return '';
  }
}

/** Kits by size (a player without a size isn't counted until they have one). */
export function kitCounts(s: Sel) {
  const c: Record<string, number> = {};
  for (const x of rosterOf(s)) if (x.sz) c[String(x.sz)] = (c[String(x.sz)] || 0) + 1;
  return c;
}
