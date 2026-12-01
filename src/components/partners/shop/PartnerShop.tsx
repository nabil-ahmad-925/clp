'use client';
/* eslint-disable @next/next/no-img-element -- the partner's photos are their own uploads (the media bucket), shown as they are. */

import { useState } from 'react';
import { LuShapes } from 'react-icons/lu';
import grid from '@/components/sections/ListingCardGrid.module.css';
import t from '@/components/sections/TeamDirectory.module.css';
import type { ResultsView } from '@/components/ui/ViewToggle';
import type { PartnerPageData, PartnerProduct } from '@/content/partnerPages';
import s from '../partnerPage.module.css';
import PartnerListBar from '../page/PartnerListBar';
import ProductCard, { isFresh } from './ProductCard';

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
] as const;
type Sort = (typeof SORTS)[number]['value'];

const sorted = (list: PartnerProduct[], sort: Sort) =>
  [...list].sort((a, b) =>
    sort === 'price-asc' ? a.price - b.price : sort === 'price-desc' ? b.price - a.price : sort === 'newest' ? (b.addedAt ?? '').localeCompare(a.addedAt ?? '') : 0,
  );

type Props = { page: PartnerPageData; products: PartnerProduct[]; onOpen: (p: PartnerProduct) => void };

/** The Shop tab: the store's banner, its bar (category, sort, grid / list) and its products, two a row on phones. */
export default function PartnerShop({ page, products, onOpen }: Props) {
  const [cat, setCat] = useState('');
  const [sort, setSort] = useState<Sort>('featured');
  const [view, setView] = useState<ResultsView>('grid');
  const [now] = useState(() => Date.now());
  const cats = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const inCat = (c: string) => products.filter((p) => !c || p.category === c);
  const shown = sorted(inCat(cat), sort);
  const cover = page.hero || products.find((p) => p.image)?.image;
  const category = {
    id: 'cat',
    name: 'All Categories',
    heading: 'Category',
    plural: 'categories',
    icon: <LuShapes />,
    options: cats.map((c) => ({ value: c, label: c, count: inCat(c).length })),
    value: cat,
    onChange: setCat,
    count: (c: string) => inCat(c).length,
  };
  return (
    <div className={s.stack}>
      <div className={s.storeBanner}>
        {cover && <img src={cover} alt="" />}
        <span className={s.storeBannerShade} aria-hidden />
        <div className={s.storeBannerText}>
          <strong>{page.store.title || `Shop ${page.name}`}</strong>
          <span>{page.store.sub || `Gear and keepsakes from ${page.name}. Every order supports ${page.short}.`}</span>
        </div>
      </div>
      <PartnerListBar chips={[category]} sort={{ value: sort, options: SORTS, onChange: setSort }} view={view} onView={setView} />
      <div key={view} className={view === 'list' ? t.listingList : `${t.listingGrid} ${grid.twoUp}`}>
        {shown.map((p) => (
          <div key={p.id} className={t.listingItem}>
            <ProductCard page={page} product={p} fresh={isFresh(p, now)} onOpen={() => onOpen(p)} view={view} />
          </div>
        ))}
      </div>
    </div>
  );
}
