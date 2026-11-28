import Link from 'next/link';
import styles from './ListingClaim.module.css';

/** Where a program claims its community listing: the partnerships page. */
const CLAIM_HREF = '/partnerships/';

type Props = {
  /** Opens the claim form (else the link goes to the partnerships page). */
  onClaim?: () => void;
  /** List view: on the left, under the row's text. */
  row?: boolean;
};

/** "From public info · Claim This Listing" on a community listing's card (ListingCard). */
export default function ListingClaim({ onClaim, row }: Props) {
  return (
    <span className={`${styles.claim} ${row ? styles.row : ''}`}>
      From public info ·{' '}
      {onClaim ? (
        <button
          type="button"
          className={styles.claimLink}
          aria-haspopup="dialog"
          onClick={(e) => {
            e.stopPropagation();
            onClaim();
          }}
        >
          Claim This Listing
        </button>
      ) : (
        <Link href={CLAIM_HREF} onClick={(e) => e.stopPropagation()}>
          Claim This Listing
        </Link>
      )}
    </span>
  );
}
