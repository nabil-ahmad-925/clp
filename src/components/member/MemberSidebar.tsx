'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isMember, partnerSignOut, type PartnerUser } from '@/content/partnerSession';
import MemberIcon from './MemberIcon';
import { MEMBER_NAV, isCurrent } from './memberNav';
import s from './member.module.css';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'ME';

/** My Account's menu (the design's dark member sidebar): who is signed in, the groups, Sign Out. On a phone it scrolls sideways. */
export default function MemberSidebar({ user }: { user: PartnerUser }) {
  const pathname = usePathname();
  return (
    <aside className={s.side} aria-label="My Account menu">
      <div className={s.who}>
        <span className={s.avatar} aria-hidden>
          {initials(user.name || user.email)}
        </span>
        <span className={s.whoText}>
          <b>{user.name || user.email}</b>
          <span>{isMember(user) ? 'CLP Member' : `Your own bookings and orders${user.access?.partnerName ? ` · ${user.access.partnerName}` : ''}`}</span>
        </span>
      </div>
      <nav className={s.nav}>
        {MEMBER_NAV.map((g) => (
          <div key={g.group} className={s.group}>
            <span className={s.groupHead}>{g.group}</span>
            {g.items.map((item) => {
              const on = isCurrent(item.href, pathname);
              return (
                <Link key={item.href} href={item.href} className={`${s.navItem} ${on ? s.navOn : ''}`} aria-current={on ? 'page' : undefined}>
                  <MemberIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <button type="button" className={s.signOut} onClick={() => void partnerSignOut()}>
        Sign Out
      </button>
    </aside>
  );
}
