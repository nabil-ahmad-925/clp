'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore, type ReactNode } from 'react';
import { useSiteUser } from '@/components/account/useSiteUser';
import MemberSidebar from './MemberSidebar';
import s from './member.module.css';

const noop = () => () => {};
/** False in the static page and the first paint, true once the browser has read who is signed in (no signed-out flash). */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * My Account (/account/…): the member's own pages inside the design's member shell. Any signed-in account sees its
 * own rows (found by its email), so a partner's owner sees their family's bookings here too. Signed out: a short card
 * that sends them to Sign In and back.
 */
export default function MemberShell({ children }: { children: ReactNode }) {
  const user = useSiteUser();
  const hydrated = useHydrated();
  const pathname = usePathname();
  if (!hydrated) return <div className={s.shell} data-header-tone="dark" aria-busy="true" />;
  if (!user) {
    return (
      <div className={s.shell} data-header-tone="dark">
        <div className={s.gate}>
          <h1>My Account</h1>
          <p>Sign in to see your bookings, orders and household.</p>
          <Link href={`/sign-in/?next=${encodeURIComponent(pathname)}`} className={s.primary}>
            Sign In
          </Link>
        </div>
      </div>
    );
  }
  return (
    // The light page behind the site header: its logo and menu read dark over it (as Sign In).
    <div className={s.shell} data-header-tone="dark">
      <div className={s.frame}>
        <MemberSidebar user={user} />
        <div className={s.main}>{children}</div>
      </div>
    </div>
  );
}
