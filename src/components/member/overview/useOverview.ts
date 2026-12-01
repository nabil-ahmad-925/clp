'use client';

import { fetchHousehold, fetchOrders, fetchUpcoming, type Household, type MemberOrder, type MemberUpcoming } from '@/content/member';
import { useMemberLoad } from '../useMemberLoad';

export type OverviewData = { bookings: MemberUpcoming; orders: { items: MemberOrder[]; more: boolean }; household: Household };

/** The Overview's reads, side by side: what's coming up, the newest orders and the household. */
const fetchOverview = async (): Promise<OverviewData> => {
  const [bookings, orders, household] = await Promise.all([fetchUpcoming(), fetchOrders(null), fetchHousehold()]);
  return { bookings, orders: { items: orders.items, more: Boolean(orders.next) }, household: household.household };
};

export const useOverview = () => useMemberLoad(fetchOverview);

/** What the member should do next: sign for a booking that isn't cleared yet, add a pickup adult for a kid without one. */
export const todosOf = (d: OverviewData) => [
  ...d.bookings.items.filter((b) => b.cleared === false).map((b) => ({ key: b.id, label: `Finish What’s Needed for ${b.title}`, href: b.ticket })),
  ...d.household.kids
    .filter((k) => !d.household.adults.some((a) => a.role === 'pickup' && a.kids?.includes(k.id)))
    .map((k) => ({ key: k.id, label: `Add a Pickup Adult for ${k.name.split(' ')[0]}`, href: '/account/household/' })),
];
