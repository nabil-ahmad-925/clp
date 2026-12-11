import type { Metadata } from 'next';
import styles from '@/components/builder/BuilderPageView.module.css';
import AthletesDirectory from '@/components/athletes/AthletesDirectory';
import BoardSwitches from '@/components/jobs/BoardSwitches';
import ListingHero from '@/components/sections/ListingHero';

export const metadata: Metadata = {
  title: { absolute: 'Athletes - Compete Like Pros™' },
  description: 'Adult athletes on CLP who chose a public profile. Under-18s are never listed.',
  alternates: { canonical: '/athletes/' },
};

/** The public Athletes page (the design's Jobs | Athletes board): adults who chose a public profile, read in the browser. */
export default function AthletesPage() {
  return (
    <>
      <ListingHero title={['Athletes']} blurb="Adult athletes on CLP who chose a public profile. Under-18s and Free Agent Program players are never listed here." extra={<BoardSwitches tab="athletes" />} />
      <div className={`${styles.content} ${styles.listing}`} data-header-tone="dark">
        <section className={styles.partnerListing}>
          <AthletesDirectory />
        </section>
      </div>
    </>
  );
}
