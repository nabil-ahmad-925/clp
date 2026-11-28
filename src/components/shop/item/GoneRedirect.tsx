'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { shopHref } from '@/content/storefront';
import w from '../wholesale.module.css';

/**
 * A product CLP took off the site for good (Supplier Updates › Remove & Redirect): its old address goes on to the
 * product or category they chose, replacing the old one in the history so Back doesn't bounce. The page's shape shows
 * while it moves.
 */
export default function GoneRedirect({ to, loc }: { to: { item: string } | { wcat: string }; loc: string }) {
  const router = useRouter();
  const href = shopHref({ view: 'bulk', ...to, ...(loc ? { loc } : {}) });
  useEffect(() => router.replace(href), [router, href]);
  return (
    <div role="status" aria-label="Opening the item that replaced it" style={{ display: 'grid', gap: 14, maxWidth: 1344, margin: '40px auto 120px', padding: '0 16px' }}>
      <span className={w.shimmer} style={{ width: '40%', height: 28 }} />
      <span className={w.shimmer} style={{ width: '100%', height: 360, borderRadius: 12 }} />
      <span className={w.shimmer} style={{ width: '60%', height: 16 }} />
    </div>
  );
}
