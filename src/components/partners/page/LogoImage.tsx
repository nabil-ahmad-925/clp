/* eslint-disable @next/next/no-img-element -- the partner's photos are their own uploads (the media bucket), shown as they are. */
import type { PartnerPageData } from '@/content/partnerPages';
import s from '../partnerPage.module.css';

/** The partner's logo, else their photo (cropped to the tile, as the experiences' partner cards), else their initials. */
export default function LogoImage({ page, alt = '' }: { page: PartnerPageData; alt?: string }) {
  if (page.logo) return <img src={page.logo} alt={alt} />;
  if (page.hero) return <img src={page.hero} alt={alt} className={s.logoPhoto} />;
  return <>{page.mono}</>;
}
