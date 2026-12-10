'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore, type ReactNode } from 'react';
import { useSiteUser } from '../account/useSiteUser';
import type { PartnerUser } from '@/content/partnerSession';
import { PEOPLE_NAV, activeHref } from './peopleNav';
import s from './people.module.css';

const noSubscribe = () => () => {};

type Props = { title: string; sub: string; actions?: ReactNode; children: (user: PartnerUser) => ReactNode };

/**
 * A page of the people area (/my-recruiting/, /programs/): the dark band behind the header, the menu, the page's title
 * and its body for the signed-in person. Signed out: what the page is for, and Sign In (back here after).
 */
export default function PeopleShell({ title, sub, actions, children }: Props) {
  const user = useSiteUser();
  const path = usePathname() ?? '';
  // The account is only known in the browser: a placeholder until then, never the signed-out card by mistake.
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  const on = activeHref(path);
  return (
    <>
      <section className={s.top} data-header-tone="light" />
      <div className={s.page} data-header-tone="dark">
        <div className={s.layout}>
          <nav className={s.menu} aria-label="My CLP">
            {PEOPLE_NAV.map((g) => (
              <div key={g.label} className={s.group}>
                <span className={s.groupLabel}>{g.label}</span>
                {g.items.map((i) => (
                  <Link key={i.href} href={i.href} className={`${s.item} ${on === i.href ? s.itemOn : ''}`} aria-current={on === i.href ? 'page' : undefined}>
                    {i.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <main className={s.main}>
            <header className={s.head}>
              <div>
                <h1 className={s.title}>{title}</h1>
                <p className={s.sub}>{sub}</p>
              </div>
              {user && actions}
            </header>
            {!ready ? <Skeleton /> : user ? children(user) : <SignedOut path={path} />}
          </main>
        </div>
      </div>
    </>
  );
}

function SignedOut({ path }: { path: string }) {
  return (
    <div className={s.card}>
      <strong className={s.cardTitle}>Sign In to Continue</strong>
      <p className={s.muted}>This page is part of your CLP account. Sign in, or create a free member account with the e-mail you applied with.</p>
      <div className={s.row}>
        <Link href={`/sign-in/?next=${encodeURIComponent(path || '/my-recruiting/')}`} className={s.primary}>
          Sign In
        </Link>
        <Link href={`/sign-in/?tab=signup&next=${encodeURIComponent(path || '/my-recruiting/')}`} className={s.secondary}>
          Create an Account
        </Link>
      </div>
    </div>
  );
}

/** The page's placeholder while it loads: blocks the size of its cards. */
export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className={s.list} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`${s.card} ${s.skeleton}`}>
          <span className={s.skLine} style={{ width: '42%' }} />
          <span className={s.skLine} style={{ width: '68%' }} />
          <span className={s.skLine} style={{ width: '30%' }} />
        </div>
      ))}
    </div>
  );
}
