import type { PartnerPageData } from '@/content/partnerPages';
import s from '../partnerPage.module.css';
import DonateButton from '../donate/DonateButton';
import SubscribeButton from '../subscribe/SubscribeButton';
import IdentityFacts from './IdentityFacts';
import LogoImage from './LogoImage';
import PartnerTags from './PartnerTags';
import { ProviderBadge } from '../../sections/ProviderBadge';

/** The seal for CLP Verified and featured partners (Instagram's shape, in the partner's button colour, as its CLP Partner tag). */
const VerifiedSeal = () => (
  <svg viewBox="-1.5 -1.5 27 27" width="100%" height="100%" aria-hidden>
    <path
      fill="var(--button, #dcbd7d)"
      stroke="#fff"
      strokeWidth="1.6"
      strokeLinejoin="round"
      d="M9.36 2.15 Q12 0 14.64 2.15 Q18 1.61 19.21 4.79 Q22.39 6 21.85 9.36 Q24 12 21.85 14.64 Q22.39 18 19.21 19.21 Q18 22.39 14.64 21.85 Q12 24 9.36 21.85 Q6 22.39 4.79 19.21 Q1.61 18 2.15 14.64 Q0 12 2.15 9.36 Q1.61 6 4.79 4.79 Q6 1.61 9.36 2.15Z"
    />
    <path d="M7.4 12.3l3.1 3.1 6.1-6.3" fill="none" stroke="var(--button-text, #fff)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const plural = (n: number, word: string) => `${n} ${n === 1 ? word : `${word}s`}`;

type Props = {
  page: PartnerPageData;
  typeLabel: string;
  subscribers: number;
  /** Their rating shows (they have one and their Reviews are on). */
  rated: boolean;
  onReviews?: () => void;
  /** Book a Session (they have experiences). */
  onBook?: () => void;
  onContact: () => void;
  onSubscribe: () => void;
};

/**
 * The partner on the white strip under the photo: the logo (its CLP Partner tag, and the seal when CLP Verified), the badges and name beside it,
 * what they do, where and their counts, then Book a Session, Contact, Subscribe and Donate. Phones show the facts as
 * IdentityFacts.
 */
export default function PartnerIdentity({ page, typeLabel, subscribers, rated, onReviews, onBook, onContact, onSubscribe }: Props) {
  // Featured's seal is off for now (CLP's ask): the seal shows for CLP Verified only. To bring it back, restore these
  // and `|| featured` below.
  // Featured as the admin's Partners list counts it: CLP's Feature star, or featured on one of its listings.
  // const featured = Boolean(page.homeFeatured) || (page.featured?.length ?? 0) > 0;
  // const sealLabel = page.verified ? 'CLP Verified' : 'Featured on CLP';
  const sealLabel = 'CLP Verified';
  return (
    <section className={s.identity} data-header-tone="dark">
      <div className={`${s.wrap} ${s.identityInner}`}>
        <span className={s.logo}>
          <LogoImage page={page} alt={`${page.name} logo`} />
        </span>
        {/* The CLP Partner tag on the logo's top left, as on the listing cards but in the partner's colour (outside its
            clip, so its tooltip shows). */}
        <span className={s.logoTag}>
          <ProviderBadge provider="partner" />
        </span>
        {/* The seal on the logo's corner (as Instagram's), outside its rounded clip: CLP Verified (featured's is off). */}
        {page.verified /* || featured */ && (
          <span className={s.verifiedMark} role="img" aria-label={sealLabel} title={sealLabel}>
            <VerifiedSeal />
          </span>
        )}
        <div className={s.identityText}>
          {/* No CLP PARTNER chip: the tag on the logo says it. */}
          {page.verified && (
            <div className={s.badges}>
              <span className={`${s.badge} ${s.badgeVerified}`}>✓ CLP VERIFIED</span>
            </div>
          )}
          <h1 className={s.name}>{page.name}</h1>
          <div className={s.identityLine}>
            <span>{[typeLabel, page.area].filter(Boolean).join(' · ')}</span>
            <span className={s.dot} aria-hidden />
            <span className={s.followers}>
              <strong>{subscribers.toLocaleString('en-US')}</strong> {subscribers === 1 ? 'subscriber' : 'subscribers'}
            </span>
            {rated && (
              <>
                <span className={s.dot} aria-hidden />
                <button type="button" className={s.ratingLink} onClick={onReviews}>
                  <strong>{page.rating}★</strong> {plural(page.reviewCount, 'review')}
                </button>
              </>
            )}
          </div>
          <IdentityFacts page={page} typeLabel={typeLabel} subscribers={subscribers} rated={rated} onReviews={onReviews} />
        </div>
        <div className={s.identityActions}>
          {onBook && (
            <button type="button" className={`${s.action} ${s.actionBrand}`} onClick={onBook}>
              Book a Session
            </button>
          )}
          <button type="button" className={`${s.action} ${s.actionOutline}`} onClick={onContact}>
            Contact
          </button>
          <SubscribeButton slug={page.slug} onOpen={onSubscribe} />
          <DonateButton slug={page.slug} short={page.short} donations={page.donations} />
          <PartnerTags analytics={page.analytics} />
        </div>
      </div>
    </section>
  );
}
