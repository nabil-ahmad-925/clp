import Link from 'next/link';
import { money, stockOf, type WsItem } from '@/content/wholesale';
import { compareWith, relatedRows } from '@/content/wsRelated';
import { priceHidden } from '@/content/wsItemFields';
import { shopHref } from '@/content/storefront';
import WholesaleCard from './WholesaleCard';
import type { Wholesale } from './wholesaleStore';
import d from './wsDetails.module.css';
import w from './wholesale.module.css';

/** "1 color", "3 colors". */
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** Under an item's page: compare similar options, then the rows of items that go with it and are like it. */
export default function WsRelated({ item, all, ws }: { item: WsItem; all: WsItem[]; ws: Wholesale }) {
  return (
    <section className={w.related}>
      <Compare item={item} others={compareWith(item, all)} />
      {relatedRows(item, all).map(([title, sub, list, allLabel, allHref]) => (
        <div key={title} className={w.relRow}>
          <div className={w.relHead}>
            <span>
              <strong>{title}</strong>
              <span>{sub}</span>
            </span>
            <Link href={allHref}>{allLabel}</Link>
          </div>
          <div className={w.relGrid}>
            {list.map((it) => (
              <WholesaleCard key={it.id} item={it} href={shopHref({ view: 'bulk', item: it.id })} ws={ws} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function Compare({ item, others }: { item: WsItem; others: WsItem[] }) {
  if (!others.length) return null;
  const list = [item, ...others];
  const rows: [string, (x: WsItem) => string][] = [
    ['Price', (x) => (priceHidden(x) ? 'On request' : `From ${money(x.price)}`)],
    ['Options', (x) => [x.colors.length ? count(x.colors.length, 'color') : '', x.sizes.length ? count(x.sizes.length, 'size') : ''].filter(Boolean).join(' · ') || 'One version'],
    ['Decoration', (x) => x.deco.join(', ') || '—'],
    ['Availability', (x) => stockOf(x)[0]],
    ['Minimum', (x) => `${x.min} ${x.min === 1 ? 'piece' : 'pieces'}`],
  ];
  return (
    <div className={d.compare}>
      <div className={w.relHead}>
        <span>
          <strong>Compare similar options</strong>
          <span>Side by side, with what’s closest to it</span>
        </span>
      </div>
      <div className={d.scroll}>
        <table className={d.table}>
          <thead>
            <tr>
              <th />
              {list.map((x) => (
                <th key={x.id}>{x.id === item.id ? `${x.name} (this item)` : <Link href={shopHref({ view: 'bulk', item: x.id })}>{x.name}</Link>}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {list.map((x) => (
                  <td key={x.id}>{value(x)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
