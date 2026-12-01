'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/** Pages that end without the site footer: the partner directory and profiles (as the original), Sign In / Sign Up, the guest's full-screen ticket, and My Account (a dashboard, as the design). */
const NO_FOOTER = ['/clp-partners/', '/sign-in/', '/ticket/', '/account/'];

export default function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return NO_FOOTER.some((p) => pathname.startsWith(p)) ? null : children;
}
