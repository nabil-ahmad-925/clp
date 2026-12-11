import type { Job } from './jobs';
import { mfg } from './manufacturingApi';

/**
 * A partner's careers page (clp-api shared/careers-page.mjs, GET /guest/careers/<slug>): their look, their careers
 * settings (template, sections, hero, Spanish…) and their open roles. Public, read in the browser (static export).
 */
export type CareersTemplate = 'classic' | 'showcase' | 'compact';
export type CareersSectionKey = 'hero' | 'culture' | 'featured' | 'roles' | 'benefits' | 'quotes';
export type CareersSettings = {
  template: CareersTemplate;
  mainColor: string;
  buttonColor: string;
  spanish: boolean;
  sections: { key: CareersSectionKey; on: boolean }[];
  hero: { kind: 'image' | 'video'; image: string; youtube: string };
  headline: string;
  intro: string;
  culture: { text: string; photos: string[] };
  benefits: { title: string; text: string }[];
  featured: string[];
  quotes: { text: string; name: string; role: string }[];
};
export type CareersPartner = { name: string; slug: string; logo: string; mono: string; color: string };
export type CareersPage = { partner: CareersPartner; careers: CareersSettings; jobs: Job[] };

export class CareersError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function fetchCareers(slug: string): Promise<CareersPage> {
  let res: Response;
  try {
    res = await fetch(mfg(`/guest/careers/${encodeURIComponent(slug)}`));
  } catch {
    throw new CareersError('We couldn’t reach CLP. Check your connection and try again.', 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new CareersError(body.error || 'This careers page couldn’t load. Try again.', res.status);
  return body as CareersPage;
}

/** Which filter a role falls under (the design's All · Coaching · Events & Front Desk · Internships). */
export type CareersFilter = 'all' | 'coaching' | 'events' | 'internships';
export const filterOf = (j: Job): CareersFilter => (j.type === 'internship' ? 'internships' : j.category === 'coaching' ? 'coaching' : j.category === 'events' || j.category === 'facilities' || j.category === 'admin' ? 'events' : 'all');
