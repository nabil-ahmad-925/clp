'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { partnerHref } from '@/content/partnerPages';
import { fetchDirectorySpaces, type DirectorySpaces as Answer } from '@/content/venue';
import VenueCard from './VenueCard';
import v from './venue.module.css';

/**
 * The spaces partners rent out, on the facilities directories (a space's "Directory" switch in Spaces & Rentals), searched
 * and paged by the API. Reserve opens the partner's Spaces tab. Nothing shows while there are none, or without an answer.
 */
export default function DirectorySpaces() {
  const [ask, setAsk] = useState({ q: '', page: 1 });
  const [typed, setTyped] = useState('');
  const [answer, setAnswer] = useState<Answer | null>(null);
  useEffect(() => {
    let live = true;
    fetchDirectorySpaces(ask.q, ask.page).then(
      (r) => live && setAnswer(r),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [ask]);
  // The search is sent once the typing stops.
  useEffect(() => {
    if (typed.trim() === ask.q) return;
    const t = setTimeout(() => setAsk({ q: typed.trim(), page: 1 }), 300);
    return () => clearTimeout(t);
  }, [typed, ask.q]);
  if (!answer || (!answer.total && !ask.q)) return null;
  return (
    <section className={v.directory} aria-labelledby="rent-a-space">
      <div className={v.directoryHead}>
        <h2 id="rent-a-space" className={v.directoryTitle}>
          Spaces to Rent
        </h2>
        <input className={v.search} type="search" aria-label="Search spaces" placeholder="Space, type or facility" maxLength={80} value={typed} onChange={(e) => setTyped(e.target.value)} />
      </div>
      {answer.items.length ? (
        <div className={v.grid}>
          {answer.items.map((x) => (
            <VenueCard key={x.id} card={{ tag: '✓ CLP PARTNER', title: x.name, line: [x.partner.name, x.type].filter(Boolean).join(' · '), price: x.rate, unit: x.unit, type: x.type }}>
              <Link className={v.reserve} href={`${partnerHref(x.partner.slug)}#spaces`} aria-label={`Reserve ${x.name} at ${x.partner.name}`}>
                Reserve
              </Link>
            </VenueCard>
          ))}
        </div>
      ) : (
        <p className={v.line}>No space matches your search.</p>
      )}
      {answer.pages > 1 && (
        <nav className={v.chips} aria-label="Pages of spaces">
          {Array.from({ length: answer.pages }, (_, i) => (
            <button key={i} type="button" className={v.chip} aria-pressed={answer.page === i + 1} aria-label={`Page ${i + 1}`} onClick={() => setAsk({ ...ask, page: i + 1 })}>
              {i + 1}
            </button>
          ))}
        </nav>
      )}
    </section>
  );
}
