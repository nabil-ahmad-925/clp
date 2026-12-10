import type { Metadata } from 'next';
import ProgramsHome from '@/components/people/programs/ProgramsHome';

// A signed-in person's own page: known only in the browser, never indexed.
export const metadata: Metadata = {
  title: { absolute: 'CLP Programs - Compete Like Pros™' },
  robots: { index: false },
};

export default function Page() {
  return <ProgramsHome />;
}
