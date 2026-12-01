import type { Metadata } from 'next';
import OrdersPage from '@/components/member/orders/OrdersPage';

export const metadata: Metadata = { title: { absolute: 'Orders & Pre-Orders - Compete Like Pros™' }, alternates: { canonical: '/account/orders/' } };

/** My Account › Orders & Pre-Orders (components/member/orders). */
export default function Page() {
  return <OrdersPage />;
}
