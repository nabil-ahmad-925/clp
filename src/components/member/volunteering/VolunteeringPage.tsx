'use client';

import { useState } from 'react';
import BookingModal from '@/components/sections/BookingModal';
import type { RowFacts } from '@/components/sections/DirectoryRow';
import { agePolicy, type AddedItem } from '@/content/listings';
import { opportunityTag } from '@/content/volunteer';
import { dayLabel, timeLabel } from '../format';
import { LoadError, PageHead, ShowMore, SkeletonRows } from '../parts';
import p from '../page.module.css';
import { VOLUNTEER_WIDGET, useVolunteering } from './useVolunteering';

/** When it runs, as the row shows it. */
const whenOf = (i: AddedItem) => (i.startDate ? `${dayLabel(i.startDate)}${i.endDate && i.endDate !== i.startDate ? ` – ${dayLabel(i.endDate)}` : ''}${i.startTime ? ` · ${timeLabel(i.startTime)}` : ''}` : 'Ongoing · pick a shift');

/** Who can join, from its age rule: adults only, youth (with a guardian's consent), or everyone. */
const whoOf = (i: AddedItem) => {
  const age = agePolicy(i.tags);
  return age.kind === 'adult' ? `Adults ${age.minAge}+` : age.kind === 'youth' ? 'Teens and kids · guardian consent' : 'Everyone · under-18s with guardian consent';
};

const factsOf = (i: AddedItem): RowFacts => ({ months: i.startDate ? whenOf(i) : undefined, price: i.priceMin ? `$${i.priceMin}` : 'Free' });

/**
 * Volunteering (T310): the volunteering listings open now (the Volunteering & Open Play directory's own), soonest
 * first, page by page. Sign Up opens the same pop-up as the directory: shifts, who's coming, and the organizer approves.
 */
export default function VolunteeringPage() {
  const { data, error, retry, more, loadingMore, moreError } = useVolunteering();
  const [open, setOpen] = useState<AddedItem | null>(null);
  return (
    <>
      <PageHead title="Volunteering" sub="Individual, family or team. Under-18s volunteer with a guardian or staff guide." />
      {error && <LoadError message="Couldn’t load the opportunities. Try again." onRetry={retry} />}
      {!error && (
        <div className={p.card}>
          {!data ? (
            <SkeletonRows rows={3} />
          ) : !data.items.length ? (
            <div className={p.empty}>
              <b>No opportunities right now</b>
              New volunteering opens often. Check back soon.
            </div>
          ) : (
            <>
              <table className={p.table}>
                <thead>
                  <tr>
                    <th>Opportunity</th>
                    <th>When</th>
                    <th>Who Can Join</th>
                    <th aria-label="Sign Up" />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((i) => (
                    <tr key={i.id}>
                      <td data-label="Opportunity">
                        <span>
                          <span className={p.strong}>{i.title}</span>
                          <span className={p.muted}>{[opportunityTag(i.tags)?.label, i.partner?.name].filter(Boolean).join(' · ')}</span>
                        </span>
                      </td>
                      <td data-label="When">{whenOf(i)}</td>
                      <td data-label="Who Can Join">{whoOf(i)}</td>
                      <td data-label="">
                        <span className={p.actions}>
                          <button type="button" className={p.pill} onClick={() => setOpen(i)}>
                            Sign Up
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {loadingMore && <SkeletonRows rows={2} />}
              <ShowMore next={data.nextCursor} loading={loadingMore} error={moreError} onMore={() => void more()} />
            </>
          )}
        </div>
      )}
      {open && <BookingModal item={open} widgetId={VOLUNTEER_WIDGET} facts={factsOf(open)} onClose={() => setOpen(null)} />}
    </>
  );
}
