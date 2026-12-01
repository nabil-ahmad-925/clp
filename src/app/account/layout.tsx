import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import MemberShell from '@/components/member/MemberShell';

export const metadata: Metadata = {
  title: { absolute: 'My Account - Compete Like Pros™' },
  description: 'Your bookings, orders, household and contact settings.',
  robots: { index: false, follow: false },
};

/** My Account (/account/…): every page in the member shell (components/member). */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return <MemberShell>{children}</MemberShell>;
}
