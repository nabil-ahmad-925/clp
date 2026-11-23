'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import shop from '@/components/pages/Checkout.module.css';
import { PARTNERSHIPS_HREF } from '@/content/partnerPages';
import { parseAmount } from '../donate';
import DonateForm from './DonateForm';
import { useDonationPartner } from './useDonationPartner';
import p from './donatePage.module.css';

/**
 * /donate/?p=<slug>[&amount=25]: a partner's donation payment page (amount, e-mail and summary, the checkout's look). Pay
 * opens the partner's own payment link, where the card is taken: no card details are ever entered here.
 */
export default function DonatePage() {
  const params = useSearchParams();
  const slug = params.get('p') ?? '';
  const { loading, page, error } = useDonationPartner(slug);
  useEffect(() => {
    if (page) document.title = `Support ${page.name} - Compete Like Pros™`;
  }, [page]);

  return (
    <>
      <section className={shop.band} data-header-tone="light" />
      <div className={shop.page} data-header-tone="dark">
        {loading ? (
          <div className={p.loading} role="status" aria-label="Loading">
            <span />
            <span />
          </div>
        ) : page?.donations ? (
          <DonateForm key={page.slug} page={page} donations={page.donations} asked={parseAmount(params.get('amount') ?? '')} />
        ) : error ? (
          <div className={shop.card}>
            <p className={shop.error}>{error}</p>
            <button type="button" className={p.again} onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        ) : (
          <div className={shop.card}>
            <h1 className={shop.title}>Donations Aren’t Open Here</h1>
            <p className={shop.muted}>This page isn’t taking donations right now.</p>
            <Link className={shop.keep} href={PARTNERSHIPS_HREF}>
              See CLP Partners
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
