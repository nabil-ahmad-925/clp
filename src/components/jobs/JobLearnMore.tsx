'use client';

import BioModal from '@/components/sections/BioModal';
import type { Job } from '@/content/jobs';
import { jobAboutCard } from './jobAboutData';

/** A role card's Learn More: the experiences' popup, as it is (see jobAboutCard). */
export default function JobLearnMore({ job, onClose }: { job: Job; onClose: () => void }) {
  return <BioModal card={jobAboutCard(job)} variant="wps" scroll onClose={onClose} />;
}
