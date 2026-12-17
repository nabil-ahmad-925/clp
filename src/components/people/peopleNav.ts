/**
 * The people area's menu (the design's J.menu for candidates, athletes, guardians and program members), one menu for
 * every member: their job search, their own or their child's recruiting, their Moments albums and CLP's programs.
 * /my-recruiting/, /moments/ and /programs/ only (the site's /account/ dashboard was removed on purpose).
 */
export type PeopleItem = { label: string; href: string };
export type PeopleGroup = { label: string; items: PeopleItem[] };

export const PEOPLE_NAV: PeopleGroup[] = [
  {
    label: 'MY JOB SEARCH',
    items: [
      { label: 'Find Jobs', href: '/jobs/' },
      { label: 'My Applications', href: '/my-recruiting/applications/' },
      { label: 'Profile & Documents', href: '/my-recruiting/profile/' },
    ],
  },
  {
    label: 'MY RECRUITING',
    items: [
      { label: 'Overview', href: '/my-recruiting/' },
      { label: 'Invites & Approvals', href: '/my-recruiting/invites/' },
      { label: 'Privacy & Data', href: '/my-recruiting/privacy/' },
    ],
  },
  {
    label: 'MY PHOTOS',
    // Moments: albums a club, team or event host shares with its members by a code (components/moments).
    items: [{ label: 'Moments', href: '/moments/' }],
  },
  {
    label: 'CLP PROGRAMS',
    items: [
      { label: 'Free Agent Program', href: '/programs/free-agent/' },
      { label: 'NIL Program', href: '/programs/nil/' },
    ],
  },
];

/** The item a path is on (the longest matching address). */
export const activeHref = (path: string) => {
  const p = path.endsWith('/') ? path : `${path}/`;
  return PEOPLE_NAV.flatMap((g) => g.items.map((i) => i.href)).filter((h) => p === h || (h !== '/my-recruiting/' && p.startsWith(h))).sort((a, b) => b.length - a.length)[0] ?? (p === '/my-recruiting/' ? '/my-recruiting/' : '');
};
