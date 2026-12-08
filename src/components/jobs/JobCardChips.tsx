import styles from '@/components/sections/ListingCard.module.css';
import { jobTypeLabel, type Job } from '@/content/jobs';

/** Under a role's card divider (where the experiences' ages sit): its type and Youth Role. Chips on a grid card, pills on a list row. */
export default function JobCardChips({ job: j, grid }: { job: Job; grid: boolean }) {
  const chip = grid ? styles.chip : styles.ages;
  return (
    <span className={grid ? styles.chips : styles.pills}>
      <span className={chip}>{jobTypeLabel(j.type)}</span>
      {j.backgroundCheck && (
        <span className={chip} title="Works with players under 18: a background check and SafeSport after the interview">
          Youth Role
        </span>
      )}
    </span>
  );
}
