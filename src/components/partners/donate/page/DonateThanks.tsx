'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import shop from '@/components/pages/Checkout.module.css';
import { PARTNERSHIPS_HREF, partnerHref } from '@/content/partnerPages';
import { useDonationPartner } from './useDonationPartner';

/**
 * /donate/thanks/?p=<slug>: where the partner's payment link sends supporters once they paid (the partner sets it there:
 * the admin's Donations page gives them this address). It thanks, and never says what was paid: only the provider knows.
 */
export default function DonateThanks() {
  const slug = useSearchParams().get('p') ?? '';
  const { page } = useDonationPartner(slug);
  return (
    <>
      <section className={shop.band} data-header-tone="light" />
      <div className={shop.page} data-header-tone="dark">
        <section className={shop.done}>
          <span className={shop.doneMark} aria-hidden>
            ✓
          </span>
          <h1 className={shop.doneTitle}>Thank You</h1>
          <p className={shop.doneText}>{page ? `Your support means a lot to everyone at ${page.name}.` : 'Your support means a lot.'}</p>
          <Link className={shop.keep} href={page ? partnerHref(page.slug) : PARTNERSHIPS_HREF}>
            {page ? `Back to ${page.short}` : 'See CLP Partners'}
          </Link>
        </section>
      </div>
    </>
  );
}
