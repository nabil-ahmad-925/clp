import { TEAM_TYPES, type ReviewSort } from '@/content/wsReviews';
import ReviewCard from './ReviewCard';
import Stars from './Stars';
import type { useReviews } from './useReviews';
import r from './reviews.module.css';

const SORTS: [ReviewSort, string][] = [
  ['recent', 'Most recent'],
  ['helpful', 'Most helpful'],
  ['high', 'Highest rating'],
  ['low', 'Lowest rating'],
  ['photos', 'With photos first'],
];

/**
 * Reviews (the design's tab): the rating, a bar per star (each filters), the box to write one (a partner) or how
 * reviews work (a guest), the filters and sort, the reviews and Show More.
 */
export default function ReviewsTab({ rv, partner, onWrite, onHow, onPhoto }: { rv: ReturnType<typeof useReviews>; partner: boolean; onWrite: () => void; onHow: () => void; onPhoto: (src: string) => void }) {
  const { data, f } = rv;
  if (!data) return null;
  const { summary: s } = data;
  const max = Math.max(1, ...s.dist);
  const filtered = Boolean(f.star || f.photos || f.verified || f.type);
  return (
    <>
      <div className={r.top}>
        <div className={r.avg}>
          <strong>{s.count ? s.avg.toFixed(1) : '–'}</strong>
          <Stars value={s.avg} size={22} />
          <span>{s.count ? `${s.count} ${s.count === 1 ? 'review' : 'reviews'} · ${s.again}% would order again` : 'No reviews yet'}</span>
        </div>
        <div className={r.bars} aria-label="Rating breakdown">
          {s.dist.map((n, i) => {
            const star = 5 - i;
            return (
              <button key={star} type="button" aria-pressed={f.star === star} aria-label={`${star} star reviews: ${n}`} onClick={() => rv.filter({ star: f.star === star ? 0 : star })} disabled={!n && f.star !== star}>
                <span>{star} star</span>
                <span className={r.track}>
                  <i style={{ width: `${n ? Math.max(2, Math.round((n / max) * 100)) : 0}%` }} />
                </span>
                <span className={r.n}>{n}</span>
              </button>
            );
          })}
        </div>
        <div className={r.cta}>
          <b>{partner ? 'Ordered this?' : 'Reviews from real teams'}</b>
          <p>{partner ? 'Tell other teams how it went. Reviews come from your CLP orders and show a verified badge.' : 'The Verified partner badge means the review is tied to a CLP order. Questions are open to anyone.'}</p>
          <button type="button" data-light={!partner} onClick={partner ? onWrite : onHow}>
            {partner ? 'Write a Review' : 'How Reviews Work'}
          </button>
        </div>
      </div>

      {s.count > 0 && (
        <div className={r.filters} role="group" aria-label="Filter reviews">
          {f.star > 0 && (
            <button type="button" className={r.chip} aria-pressed="true" onClick={() => rv.filter({ star: 0 })}>
              {f.star} star ×
            </button>
          )}
          <button type="button" className={r.chip} aria-pressed={f.photos} onClick={() => rv.filter({ photos: !f.photos })}>
            With Photos · {s.photos}
          </button>
          <button type="button" className={r.chip} aria-pressed={f.verified} onClick={() => rv.filter({ verified: !f.verified })}>
            Verified Partners
          </button>
          <select className={r.select} aria-label="Team type" value={f.type} onChange={(e) => rv.filter({ type: e.target.value })}>
            <option value="">All team types</option>
            {TEAM_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <span className={r.spacer} />
          <span className={r.count}>{rv.stale ? 'Loading…' : `Showing ${data.items.length} of ${data.total}`}</span>
          <select className={r.select} aria-label="Sort reviews" value={f.sort} onChange={(e) => rv.filter({ sort: e.target.value as ReviewSort })}>
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>
                Sort: {l}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={r.list} aria-busy={rv.stale}>
        {rv.stale ? (
          <ListLoading />
        ) : data.items.length ? (
          data.items.map((x) => <ReviewCard key={x.id} x={x} voted={data.voted.includes(x.id)} onHelpful={() => rv.helpful(x.id)} onPhoto={onPhoto} />)
        ) : filtered ? (
          <div className={r.none}>
            No reviews match these filters.{' '}
            <button type="button" className={r.link} onClick={rv.clear}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className={r.none}>{partner ? 'No reviews yet. Ordered it? Be the first to tell other teams how it went.' : 'No reviews yet. Partners who order it review it here.'}</div>
        )}
      </div>
      {rv.failed && (
        <div className={r.error} role="alert">
          We couldn’t load more reviews.{' '}
          <button type="button" className={r.link} onClick={rv.reload}>
            Try Again
          </button>
        </div>
      )}
      {!rv.stale && data.next && (
        <div className={r.more}>
          <button type="button" onClick={rv.more} disabled={rv.busy}>
            {rv.busy ? 'Loading…' : 'Show More Reviews'}
          </button>
        </div>
      )}
    </>
  );
}

/** Reviews while they load: the cards' shape, never an empty list. */
export function ListLoading() {
  return (
    <div role="status" aria-label="Loading reviews">
      {[0, 1].map((i) => (
        <div key={i} className={r.card} aria-hidden>
          <span className={r.shimmer} style={{ width: 140, height: 44 }} />
          <span style={{ display: 'grid', gap: 10 }}>
            <span className={r.shimmer} style={{ width: '30%', height: 16 }} />
            <span className={r.shimmer} style={{ width: '60%', height: 18 }} />
            <span className={r.shimmer} style={{ width: '100%', height: 44 }} />
          </span>
        </div>
      ))}
    </div>
  );
}
