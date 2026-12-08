'use client';
/* eslint-disable @next/next/no-img-element -- CLP's mark on a role without a photo, shown as it is. */

import Image from 'next/image';
import { ProviderBadge } from '@/components/sections/ProviderBadge';
import styles from '@/components/sections/ListingCard.module.css';
import type { Job } from '@/content/jobs';
import { site } from '@/content/site';
import own from './JobListingCard.module.css';
import { SaveHeart } from './SaveHeart';

/** Its cover photo, else its partner's page photo. */
export const jobPhoto = (j: Job) => j.image || j.partner?.hero || '';
export const jobProvider = (j: Job) => (j.partner ? 'partner' : j.clp ? 'clp' : undefined);

/** A role's photo (else its colour with CLP's mark): only the CLP / CLP Partner tag on the top left and the heart on the top right. */
export default function JobCardMedia({ job: j, grid, saved, onSave, eager }: { job: Job; grid: boolean; saved: boolean; onSave: () => void; eager?: boolean }) {
  const photo = jobPhoto(j);
  const provider = jobProvider(j);
  return (
    <div className={styles.media} style={photo ? undefined : { background: j.partner?.color ?? '#0a0a0a' }}>
      {photo ? (
        <Image className={styles.image} src={photo} alt="" fill sizes={grid ? '(max-width: 480px) 100vw, (max-width: 1100px) 50vw, 320px' : '(max-width: 767px) 100vw, 320px'} loading={eager ? 'eager' : 'lazy'} />
      ) : (
        <img className={own.mark} src={site.logo.light} alt="" />
      )}
      <span className={styles.shade} aria-hidden />
      <ProviderBadge provider={provider} />
      <SaveHeart title={j.title} saved={saved} onSave={onSave} className={own.heart} />
    </div>
  );
}
