/* eslint-disable @next/next/no-img-element -- the partner's photos are their own uploads (the media bucket), shown as they are. */
import lc from '@/components/sections/ListingCard.module.css';
import type { ResultsView } from '@/components/ui/ViewToggle';
import type { PartnerPageData, PartnerProduct } from '@/content/partnerPages';
import s from '../partnerPage.module.css';
import { dollars } from '../page/format';
import { luminance, rgbOf } from '../page/palette';
import { titleCase } from '../page/titleCase';

const DARK_COLORS = /black|navy|maroon|burgundy|wine|charcoal|forest|dark|crimson|red|royal|purple|brown|graphite/;
/** A product without a photo: on the partner's colour when the product's first colour is a dark one, else on cream. */
const darkTile = (p: PartnerProduct) => {
  const first = (p.optionGroups.find((g) => g.kind === 'Colors')?.values[0] ?? '').toLowerCase();
  const rgb = rgbOf(first);
  return rgb ? luminance(rgb) < 0.2 : DARK_COLORS.test(first);
};

/** A product's tile photo, or the partner's mark when it has none (the design's AFC tiles). */
function ProductImage({ page, product }: { page: PartnerPageData; product: PartnerProduct }) {
  return product.image ? (
    <img src={product.image} alt={product.title} loading="lazy" />
  ) : (
    <span className={`${s.productBlank} ${darkTile(product) ? '' : s.productBlankLight}`}>
      <span className={s.productMono}>{page.mono}</span>
      <span>{product.category.toUpperCase()}</span>
    </span>
  );
}

const subOf = (p: PartnerProduct) => [p.collection, p.optionGroups.find((g) => g.kind === 'Colors')?.values[0]].filter(Boolean).join(' · ');
/** Added in the last 30 days: the card's NEW tag. */
export const isFresh = (p: PartnerProduct, now: number) => Boolean(p.addedAt) && now - Date.parse(p.addedAt!) < 30 * 86_400_000;

type Props = { page: PartnerPageData; product: PartnerProduct; fresh: boolean; onOpen: () => void; view?: ResultsView };

/**
 * A product as the experiences pages' card: the photo (NEW), its category, name, collection and colour, price and View
 * Item; a row of the list in the list view (the price on the left of the foot, View Item on the right).
 */
export default function ProductCard({ page, product, fresh, onOpen, view = 'grid' }: Props) {
  const viewButton = (wide: boolean) => (
    <button
      type="button"
      className={`${lc.cta} ${wide ? lc.ctaWide : ''}`}
      aria-label={`View ${product.title}`}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      View Item
    </button>
  );
  return (
    <article className={[lc.card, view === 'list' && lc.list, lc.verified].filter(Boolean).join(' ')} onClick={onOpen}>
      <div className={`${lc.media} ${s.productCardMedia}`}>
        <ProductImage page={page} product={product} />
        {fresh && <span className={s.productTag}>New</span>}
      </div>
      <div className={lc.body}>
        {product.category && <span className={lc.provider}>{titleCase(product.category)}</span>}
        <h3 className={lc.title}>{product.title}</h3>
        {subOf(product) && <span className={s.mutedSmall}>{subOf(product)}</span>}
        {view === 'list' ? (
          <div className={lc.footer}>
            <span className={lc.bigPrice}>{dollars(product.price)}</span>
            {viewButton(false)}
          </div>
        ) : (
          <>
            <span className={lc.bigPrice}>{dollars(product.price)}</span>
            <div className={lc.facilityFooter}>{viewButton(true)}</div>
          </>
        )}
      </div>
    </article>
  );
}
