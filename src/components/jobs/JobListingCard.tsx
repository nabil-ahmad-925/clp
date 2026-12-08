'use client';

import type { MouseEvent } from 'react';
import styles from '@/components/sections/ListingCard.module.css';
import type { ResultsView } from '@/components/ui/ViewToggle';
import { daysUntil, payShort, shortDate, unpaidText, workplaceLabel, type Job } from '@/content/jobs';
import { PARTNER_SPORTS } from '@/content/partnerPages';
import JobCardChips from './JobCardChips';
import JobCardMedia, { jobProvider } from './JobCardMedia';
import own from './JobListingCard.module.css';
import SportsFact from './SportsFact';

/** "Apply by Oct 24", or "Rolling" (open until filled). */
const applyBy = (j: Job) => (j.deadline ? `Apply by ${shortDate(j.deadline)}` : 'Rolling');
/**
 * Its pay as the experiences' price: the amount, and what it is for after it, smaller ("/ session", "stipend",
 * "· School Credit"). null when not listed.
 */
const payParts = (j: Job): { amount: string; unit: string } | null => {
  const pay = payShort(j);
  if (pay) {
    const [amount, per] = pay.split(' / ');
    if (per) return { amount, unit: `/ ${per}` };
    return pay.endsWith(' stipend') ? { amount: pay.slice(0, -' stipend'.length), unit: 'stipend' } : { amount: pay, unit: '' };
  }
  // A volunteer role's type already says so (under the divider); an unpaid internship gives school credit.
  return j.type === 'volunteer' ? { amount: 'Unpaid', unit: '' } : unpaidText(j) ? { amount: 'Unpaid', unit: '· School Credit' } : null;
};
const sportLabel = (id: string) => PARTNER_SPORTS.find((s) => s.id === id)?.label ?? id;
const where = (j: Job) => (j.location ? `${j.location} (${workplaceLabel(j.workplace)})` : workplaceLabel(j.workplace));

const CalendarIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

const PinIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

type Props = {
  job: Job;
  view: ResultsView;
  saved: boolean;
  onSave: () => void;
  /** View Job: the role's popup. */
  onView: () => void;
  /** The rest of the card: the role's Learn More (as the experiences'). */
  onOpen: () => void;
  eager?: boolean;
};

/**
 * A role's card, the experiences' card (ListingCard) to the pixel: its photo with the CLP tag and the heart, who posted
 * it, the title, the deadline, where and its sports, the pay, then its type and Youth Role under the divider, and View
 * Job. A click anywhere else opens its Learn More.
 */
export default function JobListingCard({ job: j, view, saved, onSave, onView, onOpen, eager }: Props) {
  const grid = view === 'grid';
  const pay = payParts(j);
  const cta = (
    <button
      type="button"
      className={`${styles.cta} ${grid ? styles.ctaWide : ''}`}
      aria-haspopup="dialog"
      aria-label={`View Job: ${j.title}`}
      onClick={(e: MouseEvent) => {
        e.stopPropagation();
        onView();
      }}
    >
      View Job
    </button>
  );
  const price = pay ? (
    <span className={grid ? styles.bigPrice : styles.price}>
      <span className={styles.amount}>{pay.amount}</span>
      {/* The space sits outside both spans, as the experiences' price: the one place a narrow card may wrap it. */}
      {pay.unit && (
        <>
          {' '}
          <span className={styles.unit}>{pay.unit}</span>
        </>
      )}
    </span>
  ) : (
    <span className={styles.noPrice}>Pay not listed</span>
  );
  return (
    <article className={[styles.card, !grid && styles.list, jobProvider(j) && styles.verified].filter(Boolean).join(' ')} onClick={onOpen}>
      <JobCardMedia job={j} grid={grid} saved={saved} onSave={onSave} eager={eager} />
      <div className={styles.body}>
        <span className={`${styles.provider} ${own.org}`} title={j.organization}>
          {j.organization}
        </span>
        <h3 className={styles.title} title={j.title}>
          {j.title}
        </h3>
        <div className={styles.facts}>
          <span className={`${styles.fact} ${j.deadline && daysUntil(j.deadline) <= 7 ? own.soon : ''}`}>
            <CalendarIcon />
            {applyBy(j)}
          </span>
          <span className={styles.fact} title={where(j)}>
            <PinIcon />
            {where(j)}
          </span>
          {j.sports.length > 0 && <SportsFact labels={j.sports.map(sportLabel)} />}
        </div>
        {grid ? (
          <>
            {price}
            <div className={styles.facilityFooter}>
              <JobCardChips job={j} grid />
              {cta}
            </div>
          </>
        ) : (
          <>
            <JobCardChips job={j} grid={false} />
            <div className={styles.footer}>
              {price}
              {cta}
            </div>
          </>
        )}
      </div>
    </article>
  );
}
