import { agePolicy, cornerTagLabel } from '@/content/listings';
import type { DirectoryItem, Provider } from '@/content/types';
import styles from './ListingCardTags.module.css';

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/** A provider's label on a card's photo; CLP's and its partners' are verified (gold, with a check). */
const BADGES: Record<Provider, { label: string; className: string; verified?: boolean }> = {
  partner: { label: 'CLP PARTNER', className: styles.badgePartner, verified: true },
  clp: { label: 'COMPETE LIKE PROS', className: styles.badgePartner, verified: true },
  sponsored: { label: 'SPONSORED', className: styles.badgeSponsored },
  community: { label: 'COMMUNITY', className: styles.badgeCommunity },
};

/** The provider's label on a card's photo (none on built-in cards). */
export function ProviderBadge({ provider }: { provider?: Provider }) {
  const badge = provider && BADGES[provider];
  if (!badge) return null;
  return (
    <span className={`${styles.badge} ${badge.className}`}>
      {badge.verified && <CheckIcon />}
      {badge.label}
    </span>
  );
}

/**
 * The tags on the top right of a card's photo: its own ("Special event") and its age rule ("21+"), as the design's.
 * `soldOut`: the sold-out bar is on the photo's foot (a narrow card moves the tags there, just above it).
 */
export function CornerTags({ card, soldOut }: { card: DirectoryItem; soldOut?: boolean }) {
  const label = card.cornerTag ? cornerTagLabel(card.cornerTag) : '';
  const policy = agePolicy(card.tags);
  const age = policy.kind === 'adult' ? `${policy.minAge}+` : '';
  if (!label && !age) return null;
  return (
    <span className={`${styles.corner} ${soldOut ? styles.soldOutAbove : ''}`}>
      {label && <span className={styles.cornerTag}>{label}</span>}
      {age && <span className={styles.cornerTag}>{age}</span>}
    </span>
  );
}
