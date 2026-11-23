/* eslint-disable @next/next/no-img-element -- the partner's logo (their own upload), shown as it is. */
import shop from '@/components/pages/Checkout.module.css';
import type { PartnerPageData } from '@/content/partnerPages';
import { dollars } from '../donate';
import p from './donatePage.module.css';

/** The donation beside the form: who it supports, the amount and the total. */
export default function DonateSummary({ page, amount }: { page: PartnerPageData; amount: number | null }) {
  const shown = amount === null ? '—' : dollars(amount);
  return (
    <aside className={shop.summary} aria-label="Donation summary">
      <strong className={shop.summaryTitle}>Donation summary</strong>
      <div className={shop.line}>
        <span className={p.logo}>{page.logo ? <img src={page.logo} alt="" /> : page.mono}</span>
        <span className={shop.lineText}>
          <strong>{page.name}</strong>
          {page.area && <span>{page.area}</span>}
        </span>
      </div>
      <div className={shop.totals}>
        <span>
          <span>One-time donation</span>
          <span>{shown}</span>
        </span>
        <span className={shop.total} aria-live="polite">
          <strong>Total</strong>
          <strong>{shown}</strong>
        </span>
      </div>
    </aside>
  );
}
