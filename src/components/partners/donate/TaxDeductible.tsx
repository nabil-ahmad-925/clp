import type { PartnerDonations } from '@/content/partnerPages';
import d from './donate.module.css';

/** "Tax-deductible" beside a partner's donation: only when CLP verified their 501(c)(3) letter. */
export default function TaxDeductible({ donations }: { donations: PartnerDonations }) {
  return donations.taxDeductible ? <span className={d.tax}>✓ Tax-deductible</span> : null;
}
