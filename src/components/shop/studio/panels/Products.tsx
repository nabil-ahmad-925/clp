'use client';

import { useState } from 'react';
import { SHAPES, type WsItem } from '@/content/wholesale';
import { cx } from '../cx';
import type { Ctx } from '../actions';
import { itemSvg } from '../look';

/**
 * Products (the design's d3LPProducts): put this design on another item, fitted to its print areas (this one stays
 * in My designs). Search by name, brand or SKU, a category, All, Recently Used (has a saved design) or Favorites;
 * 8 at a time.
 */
const PAGE = 8;
type F = 'all' | 'recent' | 'fav';

function Row({ c, it, cur }: { c: Ctx; it: WsItem; cur?: boolean }) {
  return (
    <div className={cx('d3prow', cur && 'cur')}>
      <span className={cx('d2mini')} data-nozoom dangerouslySetInnerHTML={{ __html: itemSvg(SHAPES[it.shape] ? it.shape : 'tee', cur ? c.st.s.color : it.colors[0] || '#111111', '') }} />
      <span className={cx('nm')}>
        <b>{it.name}</b>
        <span>{cur ? `Editing now · ${it.cat}` : `${it.brand} · ${it.cat}`}</span>
      </span>
      {!cur && (
        <button type="button" className={cx('d3btn l')} onClick={() => c.switchTo(it)}>
          Edit
        </button>
      )}
    </div>
  );
}

export default function Products({ c }: { c: Ctx }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<F>('all');
  const [cat, setCat] = useState('');
  const [n, setN] = useState(PAGE);
  const others = c.all.filter((x) => x.id !== c.item.id);
  const cats = [...new Set(others.map((x) => x.cat))].sort();
  const recent = c.drafts.list.map((d) => d.itemId);
  const favs = others.filter((x) => c.ws.isFav(x.id)).length;
  const k = q.toLowerCase().trim();
  const list = others
    .filter((x) => (!cat || x.cat === cat) && (f !== 'fav' || c.ws.isFav(x.id)) && (f !== 'recent' || recent.includes(x.id)))
    .filter((x) => !k || `${x.name} ${x.brand} ${x.id}`.toLowerCase().includes(k))
    .sort((a, b) => (f === 'recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) : 0));
  const chips: [F, string][] = [
    ['all', 'All'],
    ['recent', 'Recently Used'],
    ['fav', `Favorites${favs ? ` · ${favs}` : ''}`],
  ];
  const reset = () => setN(PAGE);
  return (
    <>
      <h4>Products</h4>
      <p className={cx('d3sm')} style={{ margin: '0 0 10px' }}>
        Put this design on another product. It’s fitted to that product’s print areas, and this one stays in My designs.
      </p>
      <input className={cx('d3q')} placeholder="Search name, brand or SKU" value={q} aria-label="Search products" onChange={(e) => (setQ(e.target.value), reset())} />
      <div className={cx('d3pf')}>
        <select value={cat} aria-label="Product type" onChange={(e) => (setCat(e.target.value), reset())}>
          <option value="">All product types</option>
          {cats.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className={cx('d3chips sm')} style={{ margin: '10px 0 8px' }} role="group" aria-label="Filter products">
        {chips.map(([id, label]) => (
          <button key={id} type="button" className={cx(f === id && 'on')} aria-pressed={f === id} onClick={() => (setF(id), reset())}>
            {label}
          </button>
        ))}
      </div>
      <Row c={c} it={c.item} cur />
      {list.slice(0, n).map((it) => (
        <Row key={it.id} c={c} it={it} />
      ))}
      {!list.length && <p className={cx('d3sm')}>No products match.</p>}
      {list.length > n && (
        <button type="button" className={cx('d3btn l w')} style={{ marginTop: 8 }} onClick={() => setN(n + PAGE)}>
          Show More ({list.length - n})
        </button>
      )}
    </>
  );
}
