'use client';

import { useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import HowReviews from './HowReviews';
import PhotoView from './PhotoView';
import QuestionsTab from './QuestionsTab';
import ReviewsTab from './ReviewsTab';
import Stars from './Stars';
import WriteReview from './WriteReview';
import { useQuestions, useReviews } from './useReviews';
import r from './reviews.module.css';

/**
 * Reviews & Questions (the design's row under the product page, closed at first): the rating and counts on the row,
 * then the Reviews and Questions tabs. Its schema.org Product markup carries the item's rating for search.
 */
export default function ReviewsSection({ item, partner }: { item: WsItem; partner: boolean }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'rev' | 'qa'>('rev');
  const [writing, setWriting] = useState(false);
  const [how, setHow] = useState(false);
  const [photo, setPhoto] = useState('');
  const rv = useReviews(item.id);
  const qa = useQuestions(item.id, open && tab === 'qa');
  const s = rv.data?.summary;
  const questions = rv.data?.questions ?? 0;
  const toQuestions = () => (setHow(false), setOpen(true), setTab('qa'));
  return (
    <details className={r.acc} open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>
        <h2>Reviews &amp; Questions</h2>
        <span className={r.sum}>
          {s ? (
            <>
              {s.count > 0 && <Stars value={s.avg} size={18} label={`Rated ${s.avg.toFixed(1)} out of 5`} />}
              {s.count > 0 ? `${s.avg.toFixed(1)} · ` : ''}
              {s.count} {s.count === 1 ? 'review' : 'reviews'} · {questions} {questions === 1 ? 'question' : 'questions'}
            </>
          ) : rv.failed ? (
            ''
          ) : (
            <span className={r.shimmer} style={{ display: 'inline-block', width: 180, height: 16 }} aria-label="Loading reviews" />
          )}
        </span>
      </summary>
      <section className={r.section} id="reviews" itemScope itemType="https://schema.org/Product">
        <meta itemProp="name" content={item.name} />
        {s && s.count > 0 && (
          <span itemProp="aggregateRating" itemScope itemType="https://schema.org/AggregateRating">
            <meta itemProp="ratingValue" content={String(s.avg)} />
            <meta itemProp="reviewCount" content={String(s.count)} />
            <meta itemProp="bestRating" content="5" />
          </span>
        )}
        <div className={r.tabs} role="tablist" aria-label="Reviews and questions">
          <button type="button" role="tab" aria-selected={tab === 'rev'} onClick={() => setTab('rev')}>
            Reviews<span>{s?.count ?? ''}</span>
          </button>
          <button type="button" role="tab" aria-selected={tab === 'qa'} onClick={() => setTab('qa')}>
            Questions<span>{questions + (qa.data?.mine.length ?? 0) || ''}</span>
          </button>
        </div>
        {tab === 'rev' ? (
          rv.data ? (
            <ReviewsTab rv={rv} partner={partner} onWrite={() => setWriting(true)} onHow={() => setHow(true)} onPhoto={setPhoto} />
          ) : rv.failed ? (
            <div className={r.error} role="alert">
              We couldn’t load the reviews.{' '}
              <button type="button" className={r.link} onClick={rv.reload}>
                Try Again
              </button>
            </div>
          ) : null
        ) : (
          <QuestionsTab qa={qa} />
        )}
      </section>
      {writing && (
        <WriteReview
          item={item}
          onClose={() => setWriting(false)}
          onPosted={() => {
            setWriting(false);
            rv.clear();
          }}
        />
      )}
      {how && <HowReviews onAsk={toQuestions} onClose={() => setHow(false)} />}
      {photo && <PhotoView src={photo} onClose={() => setPhoto('')} />}
    </details>
  );
}
