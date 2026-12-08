import { bioToHtml } from '@/content/listings';
import type { Job } from '@/content/jobs';
import { partnerHref } from '@/content/partnerPages';
import type { FacilityCard } from '@/content/types';

/**
 * A role's Learn More, filled as an experience's (the same popup): who posted it over the title, its description, its
 * photos, and Learn More to the partner's page (CLP's About Us for CLP's own roles).
 */
export function jobAboutCard(j: Job): FacilityCard {
  const photos = [...new Set([j.image, j.partner?.hero].filter((x): x is string => Boolean(x)))];
  // One button for every role: Learn More, to its partner's page (CLP's About Us for CLP's own roles).
  const href = j.partner ? partnerHref(j.partner.slug) : j.clp ? '/about-us/' : '';
  const button = href ? { label: 'Learn More', href } : null;
  return {
    image: photos[0] ?? '',
    subtitle: j.organization,
    title: j.title,
    excerpt: '',
    bio: j.description,
    bioHtml: bioToHtml(j.description),
    bioImages: photos,
    socials: [],
    buttons: button ? [button] : [],
  };
}
