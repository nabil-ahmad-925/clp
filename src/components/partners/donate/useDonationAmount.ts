'use client';

import { useState } from 'react';
import type { PartnerDonations } from '@/content/partnerPages';
import { parseAmount } from './donate';

export type AmountPick = number | 'custom';

/** The amount first on show: the one asked for (when the partner offers it), else their second suggestion (the design's). */
function firstPick({ amounts, custom }: PartnerDonations, asked: number | null): { picked: AmountPick; typed: string } {
  if (asked !== null && amounts.includes(asked)) return { picked: asked, typed: '' };
  if (asked !== null && custom) return { picked: 'custom', typed: String(asked) };
  return { picked: amounts[1] ?? amounts[0] ?? 'custom', typed: '' };
}

/** The amount a supporter picks or types. `amount` is null until it's one that can be given. */
export function useDonationAmount(donations: PartnerDonations, asked: number | null = null) {
  const [{ picked, typed }, set] = useState(() => firstPick(donations, asked));
  const amount = picked === 'custom' ? parseAmount(typed) : picked;
  return {
    picked,
    typed,
    amount,
    bad: picked === 'custom' && typed.trim() !== '' && amount === null,
    pick: (next: AmountPick) => set({ picked: next, typed }),
    type: (next: string) => set({ picked: 'custom', typed: next }),
  };
}

export type DonationAmount = ReturnType<typeof useDonationAmount>;
