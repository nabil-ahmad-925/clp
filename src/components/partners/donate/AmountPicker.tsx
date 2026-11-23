'use client';

import type { PartnerDonations } from '@/content/partnerPages';
import { dollars } from './donate';
import type { DonationAmount } from './useDonationAmount';
import d from './donate.module.css';

/** The partner's suggested amounts as buttons, and the supporter's own when the partner allows it. */
export default function AmountPicker({ donations, value, large }: { donations: PartnerDonations; value: DonationAmount; large?: boolean }) {
  const chip = (on: boolean) => [d.chip, large && d.chipLarge, on && d.chipOn].filter(Boolean).join(' ');
  return (
    <>
      <div className={d.chips} role="group" aria-label="Amount">
        {donations.amounts.map((a) => (
          <button key={a} type="button" className={chip(value.picked === a)} aria-pressed={value.picked === a} onClick={() => value.pick(a)}>
            {dollars(a)}
          </button>
        ))}
        {donations.custom && (
          <button type="button" className={chip(value.picked === 'custom')} aria-pressed={value.picked === 'custom'} onClick={() => value.pick('custom')}>
            Custom
          </button>
        )}
      </div>
      {value.picked === 'custom' && (
        <label className={d.label}>
          Your amount
          <input className={d.custom} inputMode="decimal" autoFocus placeholder="$25" maxLength={12} value={value.typed} aria-invalid={value.bad} onChange={(e) => value.type(e.target.value)} />
          {value.bad && <span className={d.bad}>Enter an amount from $1 to $100,000.</span>}
        </label>
      )}
    </>
  );
}
