/**
 * My Account's menu (the Partner Dashboard design's member menu), in the design's groups. Only the pages built so far
 * are listed: What's Needed, Messages, Watch Parties, Scholarships, Report a Problem and Standing & Appeals join as they
 * are built (each waits on its CLP or partner side).
 */
export type MemberIcon = 'grid' | 'cal' | 'users' | 'box' | 'award' | 'star' | 'edit' | 'mail';
export type MemberNavItem = { href: string; label: string; icon: MemberIcon };

export const MEMBER_NAV: { group: string; items: MemberNavItem[] }[] = [
  {
    group: 'My Account',
    items: [
      { href: '/account/', label: 'Overview', icon: 'grid' },
      { href: '/account/bookings/', label: 'My Bookings', icon: 'cal' },
      { href: '/account/household/', label: 'Household & Guardians', icon: 'users' },
      { href: '/account/orders/', label: 'Orders & Pre-Orders', icon: 'box' },
    ],
  },
  {
    group: 'Things to Do',
    items: [
      { href: '/account/volunteering/', label: 'Volunteering', icon: 'award' },
      { href: '/account/saved/', label: 'Saved Partners', icon: 'star' },
      { href: '/account/reviews/', label: 'Reviews to Write', icon: 'edit' },
    ],
  },
  { group: 'Settings', items: [{ href: '/account/consent/', label: 'Contact & Consent', icon: 'mail' }] },
];

/** Whether a menu item is the page at `pathname` (Overview only on /account/ itself). */
export const isCurrent = (href: string, pathname: string) => (href === '/account/' ? pathname === '/account/' || pathname === '/account' : pathname.startsWith(href));
