import { LuMapPin, LuShapes } from 'react-icons/lu';
import type { PartnerPageData } from '@/content/partnerPages';
import s from '../partnerPage.module.css';

type Props = {
  page: PartnerPageData;
  typeLabel: string;
  subscribers: number;
  /** Their rating shows (they have one and their Reviews are on). */
  rated: boolean;
  /** Opens the Reviews tab (when it shows). */
  onReviews?: () => void;
};

/**
 * Phones' facts under the name: what they do and where (each with its icon), then the rating, reviews and subscribers
 * as a row of counts (as a profile's). Wider screens keep the one line of the design (PartnerIdentity).
 */
export default function IdentityFacts({ page, typeLabel, subscribers, rated, onReviews }: Props) {
  const Count = onReviews ? 'button' : 'div';
  const tap = onReviews ? { type: 'button' as const, onClick: onReviews } : {};
  return (
    <div className={s.phoneFacts}>
      {(typeLabel || page.area) && (
        <div className={s.phoneMeta}>
          {typeLabel && (
            <span>
              <LuShapes aria-hidden />
              {typeLabel}
            </span>
          )}
          {page.area && (
            <span>
              <LuMapPin aria-hidden />
              {page.area}
            </span>
          )}
        </div>
      )}
      <div className={s.factStrip}>
        {rated && page.rating != null && (
          <>
            <Count className={s.fact} {...tap}>
              <strong>{Number(page.rating).toFixed(1)}★</strong>
              <span>Rating</span>
            </Count>
            <Count className={s.fact} {...tap}>
              <strong>{page.reviewCount.toLocaleString('en-US')}</strong>
              <span>{page.reviewCount === 1 ? 'Review' : 'Reviews'}</span>
            </Count>
          </>
        )}
        <div className={s.fact}>
          <strong>{subscribers.toLocaleString('en-US')}</strong>
          <span>{subscribers === 1 ? 'Subscriber' : 'Subscribers'}</span>
        </div>
      </div>
    </div>
  );
}
