import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './ListingHero.module.css';

type Props = {
  /** The title's lines, each on its own ("Fútbol (Soccer)", "Advancement & Workshops Nearby"; see listingTitleLines). */
  title: string[];
  blurb?: string;
  /** The page it belongs to, on the heading's bottom line ("← Updates & News"): an article list's breadcrumb. */
  back?: { label: string; href: string };
  /** A gold label above the title ("EXPECTATIONS & COMMITMENT"). */
  eyebrow?: string;
  /** A grey line under the blurb ("3 minute read · Updated Oct 15, 2026 · Version 2.0"). */
  meta?: string;
  /** Something small under the blurb (the jobs board's English / Español switch). */
  extra?: ReactNode;
};

/**
 * A listing page's heading (the new design): the title and the category's line, centred on black. The search bar
 * (DirectorySearchSlot) sits on its bottom edge, so it keeps room for the bar's top half.
 */
export default function ListingHero({ title, blurb, back, eyebrow, meta, extra }: Props) {
  return (
    <section className={`${styles.hero} ${back ? styles.withBack : ''} ${eyebrow || meta ? styles.withMeta : ''}`} data-header-tone="light" data-page-hero>
      <div className={styles.inner}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h1 className={styles.title}>
          {title.map((line, i) => (
            <span key={i} className={styles.line}>
              {i > 0 && ' '}
              {line}
            </span>
          ))}
        </h1>
        {blurb && <p className={styles.blurb}>{blurb}</p>}
        {meta && <span className={styles.meta}>{meta}</span>}
        {extra}
        {back && (
          <Link href={back.href} className={styles.back}>
            <span className="glyph" aria-hidden>←</span> {back.label}
          </Link>
        )}
      </div>
    </section>
  );
}
