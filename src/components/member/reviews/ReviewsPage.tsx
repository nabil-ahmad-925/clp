'use client';

import Link from 'next/link';
import { fetchReviewsToWrite } from '@/content/member';
import { dayLabel } from '../format';
import { LoadError, PageHead, SkeletonRows } from '../parts';
import p from '../page.module.css';
import { useMemberLoad } from '../useMemberLoad';

/**
 * Reviews to Write (T310): sessions with a CLP Partner the member was checked in at in the last 90 days and hasn't
 * reviewed yet. Write Review opens the booking's own page, which has the review form; a written review leaves the list.
 */
export default function ReviewsPage() {
  const { data, error, retry } = useMemberLoad(fetchReviewsToWrite);
  return (
    <>
      <PageHead title="Reviews to Write" sub="Rate the sessions you went to. The partner sees your review and can reply." />
      {error && <LoadError message={error} onRetry={retry} />}
      {!error && (
        <div className={p.card} style={{ maxWidth: 860 }}>
          {!data ? (
            <SkeletonRows rows={2} />
          ) : !data.items.length ? (
            <div className={p.empty}>
              <b>Nothing to review</b>
              After you’re checked in at a session, it shows here so you can tell others how it went.
            </div>
          ) : (
            data.items.map((b) => (
              <div key={b.id} className={p.row}>
                <div className={p.rowText}>
                  <b>{b.title}</b>
                  <span>
                    {b.soldBy} · {dayLabel(b.date)}
                  </span>
                </div>
                <Link href={b.link} className={p.pill}>
                  Write Review
                </Link>
              </div>
            ))
          )}
        </div>
      )}
    </>
  );
}
