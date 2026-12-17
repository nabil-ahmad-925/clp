'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import shop from '@/components/pages/Checkout.module.css';
import { partnerHref, type PartnerDonations, type PartnerPageData } from '@/content/partnerPages';
import AmountPicker from '../AmountPicker';
import TaxDeductible from '../TaxDeductible';
import { dollars, isEmail, payNote, paymentUrl, takesEmail } from '../donate';
import { useDonationAmount } from '../useDonationAmount';
import DonateSummary from './DonateSummary';
import LockIcon from './LockIcon';
import p from './donatePage.module.css';

/** The donation itself: the amount, the supporter's e-mail (when the payment page takes it) and Pay. */
export default function DonateForm({ page, donations, asked }: { page: PartnerPageData; donations: PartnerDonations; asked: number | null }) {
  const value = useDonationAmount(donations, asked);
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const [opening, setOpening] = useState(false);
  // Back from the payment page, the browser may show this page just as it was left: Pay works again.
  useEffect(() => {
    const back = () => setOpening(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const emailError = email.trim() && !isEmail(email) ? 'Enter a valid email, or leave it empty.' : '';
  const amountError = value.amount === null && !value.bad ? 'Choose an amount.' : '';
  const pay = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (value.amount === null || emailError || opening) return;
    setOpening(true);
    window.location.assign(paymentUrl(donations, { slug: page.slug, amount: value.amount, email }));
  };

  return (
    <form className={shop.layout} onSubmit={pay} noValidate>
      <div className={shop.main}>
        <div className={shop.head}>
          <span className={shop.crumbs}>
            <Link href={partnerHref(page.slug)}>{page.short}</Link> › Donate
          </span>
          <h1 className={shop.h1}>Support {page.name}</h1>
          {donations.message && <p className={p.message}>{donations.message}</p>}
          <TaxDeductible donations={donations} />
        </div>

        <div className={shop.block}>
          <h2 className={shop.section}>Choose an Amount</h2>
          <AmountPicker donations={donations} value={value} large />
          {tried && amountError && (
            <span className={shop.fieldError} role="alert">
              {amountError}
            </span>
          )}
        </div>

        {takesEmail(donations) && (
          <label className={shop.block}>
            <span className={shop.section}>Your Email</span>
            <span className={shop.field}>
              <input className={shop.input} type="email" autoComplete="email" maxLength={254} placeholder="Email (optional)" value={email} aria-invalid={tried && Boolean(emailError)} onChange={(e) => setEmail(e.target.value)} />
              {tried && emailError && (
                <span className={shop.fieldError} role="alert">
                  {emailError}
                </span>
              )}
            </span>
          </label>
        )}

        <div className={shop.block}>
          <h2 className={shop.section}>Payment</h2>
          <p className={`${shop.payNote} ${p.note}`}>
            <LockIcon />
            {payNote(donations, value.amount)}
          </p>
        </div>

        <button type="submit" className={shop.pay} disabled={opening}>
          {opening ? 'Opening secure payment…' : value.amount === null ? 'Donate' : `Donate ${dollars(value.amount)}`}
        </button>
        <span className={shop.secure}>The payment provider may charge its own processing fee. Tax-deductible wording only applies to registered nonprofits.</span>
      </div>
      <DonateSummary page={page} amount={value.amount} />
    </form>
  );
}
