import { agePolicy, cornerTagLabel } from '@/content/listings';
import type { DirectoryItem } from '@/content/types';
import styles from './ListingCardTags.module.css';

/**
 * The tags on the top right of a card's photo: its own ("Special event") and its age rule ("21+"), as the design's.
 * `soldOut`: the sold-out bar is on the photo's foot (a narrow card moves the tags there, just above it).
 */
export function CornerTags({ card, soldOut, besideHeart }: { card: DirectoryItem; soldOut?: boolean; besideHeart?: boolean }) {
  const label = card.cornerTag ? cornerTagLabel(card.cornerTag) : '';
  const policy = agePolicy(card.tags);
  const age = policy.kind === 'adult' ? `${policy.minAge}+` : '';
  if (!label && !age) return null;
  return (
    <span className={`${styles.corner} ${soldOut ? styles.soldOutAbove : ''} ${besideHeart ? styles.besideHeart : ''}`}>
      {label && <span className={styles.cornerTag}>{label}</span>}
      {age && <span className={styles.cornerTag}>{age}</span>}
    </span>
  );
}
