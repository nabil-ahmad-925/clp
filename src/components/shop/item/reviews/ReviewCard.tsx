/* eslint-disable @next/next/no-img-element -- a buyer's photo, as they uploaded it. */
import type { Review } from '@/content/wsReviews';
import Stars from './Stars';
import r from './reviews.module.css';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
/** Posted in the last few minutes: theirs, just now. */
const justNow = (iso: string) => Date.now() - new Date(iso).getTime() < 10 * 60_000;

/** One review (the design's card, with schema.org Review markup): who, the rating, what they said, CLP's reply. */
export default function ReviewCard({ x, voted, onHelpful, onPhoto }: { x: Review; voted: boolean; onHelpful: () => void; onPhoto: (src: string) => void }) {
  return (
    <article className={r.card} itemProp="review" itemScope itemType="https://schema.org/Review">
      <div className={r.who}>
        <span className={r.avatar} aria-hidden>
          {initials(x.name)}
        </span>
        <div>
          <b itemProp="author" itemScope itemType="https://schema.org/Person">
            <span itemProp="name">{x.name}</span>
          </b>
          {x.team && <span className={r.sm}>{x.team}</span>}
          {x.teamType && <span className={r.sm}>{x.teamType}</span>}
          {x.verified && <span className={r.verified}>✓ Verified partner</span>}
        </div>
      </div>
      <div>
        <div className={r.line1}>
          <span itemProp="reviewRating" itemScope itemType="https://schema.org/Rating">
            <meta itemProp="ratingValue" content={String(x.rating)} />
            <meta itemProp="bestRating" content="5" />
            <Stars value={x.rating} label={`${x.rating} out of 5 stars`} />
          </span>
          <time itemProp="datePublished" dateTime={x.date.slice(0, 10)}>
            {day(x.date)}
          </time>
          {justNow(x.date) && <span className={r.pending}>Just posted</span>}
        </div>
        <h4 itemProp="name">{x.title}</h4>
        <p itemProp="reviewBody">{x.text}</p>
        <dl className={r.meta}>
          {x.color && (
            <div>
              <dt>Color</dt>
              <dd>{x.color}</dd>
            </div>
          )}
          {x.size && (
            <div>
              <dt>Size</dt>
              <dd>{x.size}</dd>
            </div>
          )}
          {x.method && (
            <div>
              <dt>Decoration</dt>
              <dd>{x.method}</dd>
            </div>
          )}
          <div>
            <dt>Ordered</dt>
            <dd>{x.qty} pieces</dd>
          </div>
        </dl>
        {x.photos.length > 0 && (
          <div className={r.photos}>
            {x.photos.map((src, i) => (
              <button key={src} type="button" onClick={() => onPhoto(src)} aria-label={`Photo ${i + 1} from ${x.name}`}>
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        {x.reply && (
          <div className={r.reply}>
            <b>Reply from CLP</b>
            {x.reply.text}
          </div>
        )}
        <div className={r.foot}>
          <button type="button" className={r.helpful} aria-pressed={voted} onClick={onHelpful}>
            Helpful · {x.helpful}
          </button>
        </div>
      </div>
    </article>
  );
}
