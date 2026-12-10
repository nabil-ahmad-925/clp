import type { Metadata } from 'next';
import NilPage from '@/components/people/programs/NilPage';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'NIL Program - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <NilPage />;
}
