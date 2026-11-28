import Image from 'next/image';
import type { DirectoryItem } from '@/content/types';
import type { RowFacts } from './DirectoryRow';
import styles from './SponsoredStrip.module.css';

type StripProps = {
  items: DirectoryItem[];
  /** A listing's city, ages, dates and price (see TeamDirectory). */
  factsOf: (item: DirectoryItem) => RowFacts;
  onOpen: (item: DirectoryItem) => void;
};

/**
 * Sponsored placements above a listing page's results (the new design's strip): two wide photo cards with the
 * Sponsored label, provider, title, when and where, and "Learn More" (which opens the listing's bio).
 */
export default function SponsoredStrip({ items, factsOf, onOpen }: StripProps) {
  return (
    <div className={styles.strip}>
      {items.map((item, i) => {
        const facts = factsOf(item);
        const when = [facts.months, facts.city].filter(Boolean).join(' · ');
        return (
          <button
            key={item.id}
            type="button"
            className={styles.stripCard}
            aria-haspopup="dialog"
            aria-label={`Sponsored: ${[item.subtitle, item.title].filter(Boolean).join(' – ')}`}
            onClick={() => onOpen(item)}
          >
            {/* Behind the text on wider screens, on top of it on a phone (two cards to a row). */}
            <span className={styles.stripMedia}>
              {item.image && (
                <Image className={styles.stripImage} src={item.image} alt="" fill sizes="(max-width: 540px) 50vw, (max-width: 767px) 100vw, 660px" priority={i === 0} />
              )}
            </span>
            <span className={styles.stripBody}>
              <span className={styles.label}>SPONSORED</span>
              {(item.partner?.name || item.subtitle) && <span className={styles.stripProvider} title={item.partner?.name || item.subtitle}>{item.partner?.name || item.subtitle}</span>}
              <span className={styles.stripTitle} title={item.title}>{item.title}</span>
              <span className={styles.stripFoot}>
                <span>{when}</span>
                <span className={styles.stripCta}>Learn More</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
