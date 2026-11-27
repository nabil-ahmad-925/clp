import type { Font } from './engine/types';

/**
 * The design library's fonts in this page (the design's font loading in dlFontSave): Google Fonts by name in one
 * stylesheet, CLP's font files as @font-face rules. Resolves once they're ready (or after a few seconds, so a slow or
 * blocked font never holds the studio up); loading the same set twice does nothing.
 */
const done = new Map<string, Promise<void>>();
const family = (f: Font) => f.id.replace(/['"\\<>]/g, '');

function googleUrl(L: Font[]) {
  const fam = L.map((f) => `family=${encodeURIComponent(family(f)).replace(/%20/g, '+')}:ital,wght@${f.style === 'italic' ? 1 : 0},${/^\d{3}$/.test(f.weight) ? f.weight : 400}`);
  return `https://fonts.googleapis.com/css2?${fam.join('&')}&display=swap`;
}
const face = (f: Font) => `@font-face{font-family:'${family(f)}';src:url('${encodeURI(f.url ?? '')}');font-weight:${/^\d{3}$/.test(f.weight) ? f.weight : 400};font-style:${f.style === 'italic' ? 'italic' : 'normal'};font-display:swap}`;

export function loadLibraryFonts(fonts: Font[]): Promise<void> {
  if (typeof document === 'undefined' || !fonts.length) return Promise.resolve();
  const key = fonts.map((f) => `${f.id}|${f.weight}|${f.style}|${f.url ?? ''}`).join(',');
  const had = done.get(key);
  if (had) return had;
  const google = fonts.filter((f) => !f.src || f.src === 'google');
  const files = fonts.filter((f) => (f.src === 'url' || f.src === 'upload') && /^https:\/\//.test(f.url ?? ''));
  const css = new Promise<void>((res) => {
    if (!google.length) return res();
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = googleUrl(google);
    l.onload = l.onerror = () => res();
    document.head.appendChild(l);
  });
  if (files.length) {
    const s = document.createElement('style');
    s.textContent = files.map(face).join('\n');
    document.head.appendChild(s);
  }
  const ready = css
    .then(() => Promise.all(fonts.map((f) => document.fonts?.load(`${f.style === 'italic' ? 'italic ' : ''}${f.weight} 24px '${family(f)}'`).catch(() => []))))
    .then(() => undefined);
  const p = Promise.race([ready, new Promise<void>((res) => setTimeout(res, 6000))]);
  done.set(key, p);
  return p;
}
