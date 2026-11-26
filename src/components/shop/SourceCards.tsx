import type { WsItem, WsSource } from '@/content/wholesale';
import { SRC, WS_SOURCES } from '@/content/wholesale';
import h from './wsHome.module.css';

const MORE: Record<WsSource, string> = { brand: 'Shop all brands', direct: 'Shop made-for-you', dist: 'Shop in-stock basics' };
const BRANDS_SHOWN = 6;

/**
 * The three ways in, as the design's source cards: name brands (each brand a filter of its own), made for you, in
 * stock. A brand shows only when something live carries it.
 */
export default function SourceCards({ items, brands, onPick }: { items: WsItem[]; brands: string[]; onPick: (next: { src?: string; brand?: string }) => void }) {
  const named = brands.filter((b) => items.some((i) => i.src === 'brand' && i.brand === b)).slice(0, BRANDS_SHOWN);
  return (
    <div className={h.sources}>
      {WS_SOURCES.map(([k, kicker, desc]) => {
        const n = items.filter((i) => i.src === k).length;
        return (
          <div key={k} className={h.source}>
            <span className={h.top}>
              <span className={h.kicker}>{kicker}</span>
              <span>{n} {n === 1 ? 'item' : 'items'}</span>
            </span>
            <strong>{SRC[k]}</strong>
            {k === 'brand' && named.length ? (
              <span className={h.brands}>
                {named.map((b) => (
                  <button key={b} type="button" onClick={() => onPick({ brand: b })}>{b}</button>
                ))}
              </span>
            ) : (
              <span className={h.desc}>{desc}</span>
            )}
            <button type="button" className={h.more} onClick={() => onPick({ src: k })}>
              {MORE[k]} <span aria-hidden>→</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
