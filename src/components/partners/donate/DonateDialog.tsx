'use client';

import { useEffect } from 'react';
import type { PartnerDonations } from '@/content/partnerPages';
import c from '../contact/contact.module.css';
import { CloseButton } from '../page/CloseButton';
import { Overlay } from '../page/Overlay';
import AmountPicker from './AmountPicker';
import TaxDeductible from './TaxDeductible';
import { donatePageHref } from './donate';
import { useDonationAmount } from './useDonationAmount';
import d from './donate.module.css';

type Props = { slug: string; short: string; donations: PartnerDonations; onClose: () => void };

/**
 * Support a partner (the Donate button's window): their message, the amounts they suggest (and their own amount when
 * they allow it), then Donate, which opens the donation payment page (/donate/) in a new tab, so a checkout or booking
 * under this window stays as it is.
 */
export default function DonateDialog({ slug, short, donations, onClose }: Props) {
  const value = useDonationAmount(donations);
  // Opened over another window (the booking confirmation), Escape closes only this one: it answers first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  return (
    <Overlay onClose={onClose} width={460} label={`Support ${short}`}>
      <div className={c.head}>
        <div className={c.heading}>
          <h2 className={c.title}>Support {short}</h2>
          {donations.message && <span className={c.sub}>{donations.message}</span>}
          <TaxDeductible donations={donations} />
        </div>
        <CloseButton onClose={onClose} />
      </div>
      <div className={d.body}>
        <AmountPicker donations={donations} value={value} />
        {value.amount === null ? (
          <span className={d.donate} role="button" aria-disabled="true">
            Donate
          </span>
        ) : (
          <a className={d.donate} href={donatePageHref(slug, value.amount)} target="_blank" rel="noopener" onClick={onClose}>
            Donate
          </a>
        )}
      </div>
    </Overlay>
  );
}
